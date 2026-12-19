import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const FE_PUBLISH_DIR = path.join(REPO_ROOT, 'deploy', 'iis-www');
const BE_PUBLISH_DIR = path.join(REPO_ROOT, 'deploy', 'iis-api');
const REPORT_PATH = path.join(REPO_ROOT, 'deploy', 'last-workflow-run.json');

function parseArgs(argv) {
  const opts = {
    reason: 'manual-workflow',
    skipBuild: false,
    skipBeRestart: false,
    forceRewrite: false,
    apiBaseUrl: '',
    iisPort: 8080,
    iisApiPort: 8081,
    bePort: 18401
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--skip-build') {
      opts.skipBuild = true;
    } else if (arg === '--skip-be-restart') {
      opts.skipBeRestart = true;
    } else if (arg === '--force-rewrite') {
      opts.forceRewrite = true;
    } else if (arg.startsWith('--reason=')) {
      opts.reason = arg.slice('--reason='.length).replace(/^['"]|['"]$/g, '').trim() || opts.reason;
    } else if (arg === '--reason' && argv[i + 1]) {
      opts.reason = String(argv[++i]).trim() || opts.reason;
    } else if (arg.startsWith('--api-base-url=')) {
      opts.apiBaseUrl = arg.slice('--api-base-url='.length).replace(/^['"]|['"]$/g, '').trim();
    } else if (arg === '--api-base-url' && argv[i + 1]) {
      opts.apiBaseUrl = String(argv[++i]).trim();
    } else if (arg.startsWith('--iis-port=')) {
      opts.iisPort = Number(arg.slice('--iis-port='.length)) || opts.iisPort;
    } else if (arg === '--iis-port' && argv[i + 1]) {
      opts.iisPort = Number(argv[++i]) || opts.iisPort;
    } else if (arg.startsWith('--iis-api-port=')) {
      opts.iisApiPort = Number(arg.slice('--iis-api-port='.length)) || opts.iisApiPort;
    } else if (arg === '--iis-api-port' && argv[i + 1]) {
      opts.iisApiPort = Number(argv[++i]) || opts.iisApiPort;
    } else if (arg.startsWith('--be-port=')) {
      opts.bePort = Number(arg.slice('--be-port='.length)) || opts.bePort;
    } else if (arg === '--be-port' && argv[i + 1]) {
      opts.bePort = Number(argv[++i]) || opts.bePort;
    }
  }

  return opts;
}

function logPhase(step, title, detail) {
  console.log(`[Phase ${step}/5] ${title} -> ${detail}`);
}

async function run() {
  const startedAt = new Date().toISOString();
  const opts = parseArgs(process.argv.slice(2));
  const report = {
    workflow: 'deploy-iis',
    startedAt,
    finishedAt: null,
    options: opts,
    phases: [],
    iisFeStatus: 'unknown',
    beDirectStatus: 'unknown',
    iisBeProxyStatus: 'unknown',
    iisUrl: `http://localhost:${opts.iisPort}`,
    iisApiUrl: `http://localhost:${opts.iisApiPort}`,
    beDirectUrl: `http://localhost:${opts.bePort}`,
    ok: false
  };

  try {
    // Phase 1/5: Pre-flight checks
    const requiredFiles = [
      path.join(REPO_ROOT, 'client', 'package.json'),
      path.join(REPO_ROOT, 'server', 'src', 'index.js'),
      path.join(REPO_ROOT, 'server', 'node_modules'),
      path.join(REPO_ROOT, 'deploy', 'iis', 'publish-iis.ps1'),
      path.join(REPO_ROOT, 'deploy', 'iis', 'ensure-api.ps1')
    ];
    for (const file of requiredFiles) {
      if (!fs.existsSync(file)) {
        throw new Error(`Thieu file/thu muc bat buoc: ${file}`);
      }
    }

    const hasRewrite = opts.forceRewrite || fs.existsSync('C:\\Windows\\System32\\inetsrv\\rewrite.dll');
    const hasArr = fs.existsSync('C:\\Program Files\\IIS\\Application Request Routing\\requestRouter.dll');
    const reverseProxyEnabled = hasRewrite && hasArr;
    const preflightDetail = `node=${process.version}, spaFallback=${hasRewrite ? 'url-rewrite' : 'http-errors'}, arrProxy=${reverseProxyEnabled}`;
    report.phases.push({ phase: 1, name: 'Pre-flight', status: 'passed', detail: preflightDetail });
    logPhase(1, 'Pre-flight', preflightDetail);

    // Phase 2/5: Build & Publish FE + BE via publish-iis.ps1
    const psScript = path.join(REPO_ROOT, 'deploy', 'iis', 'publish-iis.ps1');
    const psArgs = [
      '-NoProfile',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      psScript,
      '-Reason',
      opts.reason,
      '-IisPort',
      String(opts.iisPort),
      '-IisApiPort',
      String(opts.iisApiPort),
      '-BePort',
      String(opts.bePort)
    ];
    if (opts.apiBaseUrl) {
      psArgs.push('-ApiBaseUrl', opts.apiBaseUrl);
    }
    if (opts.skipBuild) psArgs.push('-SkipBuild');
    if (opts.skipBeRestart) psArgs.push('-SkipBeRestart');
    if (opts.forceRewrite) psArgs.push('-ForceRewrite');

    const psOutput = execFileSync('powershell', psArgs, {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 60000,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    const outLines = psOutput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of outLines) {
      console.log(`  ${line}`);
    }
    report.phases.push({
      phase: 2,
      name: 'Build & Publish FE+BE',
      status: 'passed',
      detail: `FE -> ${FE_PUBLISH_DIR}; BE -> ${BE_PUBLISH_DIR} (reason=${opts.reason})`
    });
    logPhase(2, 'Build & Publish FE+BE', `Synced FE + BE (reason=${opts.reason})`);

    // Phase 3/5: Artifact Verification (FE + BE)
    const feRequired = [
      path.join(FE_PUBLISH_DIR, 'index.html'),
      path.join(FE_PUBLISH_DIR, 'web.config'),
      path.join(FE_PUBLISH_DIR, 'deploy-info.json')
    ];
    const beRequired = [
      path.join(BE_PUBLISH_DIR, 'src', 'index.js'),
      path.join(BE_PUBLISH_DIR, '.env'),
      path.join(BE_PUBLISH_DIR, 'node_modules'),
      path.join(BE_PUBLISH_DIR, 'logs'),
      path.join(BE_PUBLISH_DIR, 'web.config'),
      path.join(BE_PUBLISH_DIR, 'deploy-info.json')
    ];
    for (const reqArtifact of [...feRequired, ...beRequired]) {
      if (!fs.existsSync(reqArtifact)) {
        throw new Error(`Thieu artifact sau publish: ${reqArtifact}`);
      }
    }

    const assetsDir = path.join(FE_PUBLISH_DIR, 'assets');
    const jsAssets = fs.existsSync(assetsDir)
      ? fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'))
      : [];
    if (jsAssets.length === 0) {
      throw new Error(`Khong tim thay JS bundle trong ${assetsDir}`);
    }

    const feMeta = JSON.parse(fs.readFileSync(path.join(FE_PUBLISH_DIR, 'deploy-info.json'), 'utf8'));
    const beMeta = JSON.parse(fs.readFileSync(path.join(BE_PUBLISH_DIR, 'deploy-info.json'), 'utf8'));
    const effectiveBePort = Number(beMeta.bePort || opts.bePort || 18401);
    report.beDirectUrl = `http://localhost:${effectiveBePort}`;
    report.feDeployInfo = feMeta;
    report.beDeployInfo = beMeta;
    report.beLogsDir = path.join(BE_PUBLISH_DIR, 'logs');
    report.feLogsDir = path.join(FE_PUBLISH_DIR, 'logs');

    const artifactDetail = `feFiles=${feMeta.filesCount}, beFiles=${beMeta.filesCount}, jsBundles=${jsAssets.length}, webConfigs=ok`;
    report.phases.push({ phase: 3, name: 'Artifact Check (FE+BE)', status: 'passed', detail: artifactDetail });
    logPhase(3, 'Artifact Check (FE+BE)', artifactDetail);

    // Phase 4/5: Deployed Backend Health Gate
    const beHealthUrl = `http://localhost:${effectiveBePort}/api/health`;
    const healthRes = await fetch(beHealthUrl, { signal: AbortSignal.timeout(4000) });
    if (!healthRes.ok) {
      throw new Error(`Deployed BE health HTTP ${healthRes.status}`);
    }
    const healthJson = await healthRes.json();
    if (!healthJson?.ok) {
      throw new Error(`Deployed BE health tra ve ok=false: ${JSON.stringify(healthJson)}`);
    }
    if (!opts.skipBeRestart && healthJson.publishedAt !== beMeta.publishedAt) {
      throw new Error(
        `Deployed BE publishedAt mismatch (expected ${beMeta.publishedAt}, got ${healthJson.publishedAt})`
      );
    }

    report.beDirectStatus = 'live';
    const apiDetail = `${beHealthUrl} -> 200 OK (mode=${healthJson.deployMode}, db=${healthJson.database}, publishedAt=${healthJson.publishedAt})`;
    report.phases.push({ phase: 4, name: 'Deployed BE Health Gate', status: 'passed', detail: apiDetail });
    logPhase(4, 'Deployed BE Health Gate', apiDetail);

    // Phase 5/5: IIS Live Probe (FE :8080 + BE Reverse Proxy :8080/api & :8081)
    const iisUrl = `http://localhost:${opts.iisPort}`;
    const iisApiUrl = `http://localhost:${opts.iisApiPort}`;
    let iisFeStatus = 'pending_admin_setup';
    let iisBeProxyStatus = reverseProxyEnabled ? 'pending_admin_setup' : 'direct_be_cors_mode';

    const probeDetails = [];
    try {
      const iisMetaRes = await fetch(`${iisUrl}/deploy-info.json`, { signal: AbortSignal.timeout(3000) });
      const iisRootRes = await fetch(`${iisUrl}/`, { signal: AbortSignal.timeout(3000) });
      const rootHtml = await iisRootRes.text();
      if (iisMetaRes.ok && iisRootRes.ok && rootHtml.includes('id="root"')) {
        const remoteMeta = await iisMetaRes.json();
        if (remoteMeta.publishedAt === feMeta.publishedAt) {
          iisFeStatus = 'live';
          probeDetails.push(`FE ${iisUrl} LIVE (${iisRootRes.headers.get('server') || 'IIS'})`);
        } else {
          iisFeStatus = 'live_stale_path';
          probeDetails.push(`FE ${iisUrl} stale (${remoteMeta.publishedAt})`);
        }
      }
    } catch {
      probeDetails.push(`FE ${iisUrl} chua gan IIS`);
    }

    if (reverseProxyEnabled) {
      try {
        const proxyRes = await fetch(`${iisUrl}/api/health`, { signal: AbortSignal.timeout(3000) });
        const apiSiteRes = await fetch(`${iisApiUrl}/api/health`, { signal: AbortSignal.timeout(3000) });
        if (proxyRes.ok && apiSiteRes.ok) {
          const proxyJson = await proxyRes.json();
          const apiSiteJson = await apiSiteRes.json();
          if (proxyJson.ok && apiSiteJson.ok) {
            iisBeProxyStatus = 'live';
            probeDetails.push(`BE Proxy ${iisUrl}/api/* & ${iisApiUrl} LIVE`);
          }
        }
      } catch {
        probeDetails.push(`IIS Reverse Proxy (:8080/api & :${opts.iisApiPort}) chua cau hinh xong`);
      }
    } else {
      probeDetails.push(
        `BE dang chay truc tiep tai http://localhost:${opts.bePort} (chay 1 lan RUN-ONCE-AS-ADMIN.cmd de bat them IIS ARR Proxy + site :${opts.iisApiPort})`
      );
    }

    report.iisFeStatus = iisFeStatus;
    report.iisBeProxyStatus = iisBeProxyStatus;
    const phase5Status =
      iisFeStatus === 'live' && (iisBeProxyStatus === 'live' || !reverseProxyEnabled)
        ? 'passed'
        : 'pending_admin_setup';
    const phase5Detail = probeDetails.join(' | ');
    report.phases.push({ phase: 5, name: 'IIS Live Probe (FE+BE)', status: phase5Status, detail: phase5Detail });
    logPhase(5, 'IIS Live Probe (FE+BE)', phase5Detail);

    report.ok = true;
    report.finishedAt = new Date().toISOString();
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');

    console.log('\n=== WORKFLOW SUMMARY (deploy-iis FE + BE) ===');
    for (const p of report.phases) {
      console.log(`  [${p.status.toUpperCase()}] Phase ${p.phase} (${p.name}): ${p.detail}`);
    }
    console.log(`  Report: ${REPORT_PATH}`);
  } catch (err) {
    report.ok = false;
    report.error = err?.message || String(err);
    report.finishedAt = new Date().toISOString();
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');
    console.error(`[deploy-iis ERROR] ${report.error}`);
    process.exit(1);
  }
}

run();
