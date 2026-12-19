param(
  [string]$ServiceName = 'EnglishCoachAPI'
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Error "Script nay can quyen Administrator. Hay bam chuot phai vao RUN-1-INSTALL-BACKEND-SERVICE-AS-ADMIN.cmd va chon 'Run as administrator'."
  exit 1
}

$backendDir = $PSScriptRoot
$logsDir = Join-Path $backendDir 'logs'
$toolsDir = Join-Path $backendDir 'tools'
$envFile = Join-Path $backendDir '.env'

New-Item -ItemType Directory -Force -Path $logsDir | Out-Null
New-Item -ItemType Directory -Force -Path $toolsDir | Out-Null

if (-not (Test-Path $envFile)) {
  Write-Error "Khong tim thay file $envFile. Hay tao file .env cau hinh DB truoc khi cai Service."
  exit 1
}

$envMap = @{}
foreach ($rawLine in (Get-Content -Path $envFile -Encoding UTF8)) {
  $line = $rawLine.Trim()
  if (-not $line -or $line.StartsWith('#')) { continue }
  $eqIdx = $line.IndexOf('=')
  if ($eqIdx -gt 0) {
    $k = $line.Substring(0, $eqIdx).Trim()
    $v = $line.Substring($eqIdx + 1).Trim()
    $envMap[$k] = $v
  }
}

$port = if ($envMap.ContainsKey('PORT') -and $envMap['PORT']) { [int]$envMap['PORT'] } else { 4001 }
$dbDriver = if ($envMap.ContainsKey('DB_DRIVER')) { $envMap['DB_DRIVER'].ToLower() } else { 'tedious' }
$dbServer = if ($envMap.ContainsKey('DB_SERVER')) { $envMap['DB_SERVER'] } else { '127.0.0.1' }
$dbPass = if ($envMap.ContainsKey('DB_PASSWORD')) { $envMap['DB_PASSWORD'] } else { '' }

if ($dbDriver -eq 'tedious' -and ($dbPass -eq 'CHANGE_ME_YOUR_SA_PASSWORD' -or [string]::IsNullOrWhiteSpace($dbPass))) {
  Write-Error "Ban chua doi mat khau DB_PASSWORD trong file $envFile (van dang la CHANGE_ME_YOUR_SA_PASSWORD). Hay mo file .env, dien mat khau SQL Server roi chay lai!"
  exit 1
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$nodeExe = if ($nodeCmd) { $nodeCmd.Source } elseif (Test-Path 'C:\Program Files\nodejs\node.exe') { 'C:\Program Files\nodejs\node.exe' } else { '' }
if (-not $nodeExe -or -not (Test-Path $nodeExe)) {
  Write-Error 'Khong tim thay Node.js (node.exe). Hay cai dat Node.js LTS (https://nodejs.org) tren Windows Server roi chay lai.'
  exit 1
}

$npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue
$npmExe = if ($npmCmd) { $npmCmd.Source } elseif (Test-Path 'C:\Program Files\nodejs\npm.cmd') { 'C:\Program Files\nodejs\npm.cmd' } else { 'npm.cmd' }

# 1. Install clean production node_modules if missing
$expressCheck = Join-Path $backendDir 'node_modules\express'
if (-not (Test-Path $expressCheck)) {
  Write-Output '[1/4] Dang cai dat Node dependencies (npm install --omit=dev)...'
  Push-Location $backendDir
  try {
    $installFlags = if ($dbDriver -eq 'tedious') { @('install', '--omit=dev', '--omit=optional') } else { @('install', '--omit=dev') }
    & $npmExe @installFlags
    if ($LASTEXITCODE -ne 0) {
      if ($dbDriver -ne 'tedious') {
        Write-Warning 'Thu cai lai voi --omit=optional...'
        & $npmExe install --omit=dev --omit=optional
      }
      if ($LASTEXITCODE -ne 0) {
        throw "npm install that bai (exit code $LASTEXITCODE)."
      }
    }
  } finally {
    Pop-Location
  }
} else {
  Write-Output '[1/4] Da co node_modules -> bo qua cai dat.'
}

# 2. Verify SQL Server connectivity & run idempotent db:init
Write-Output '[2/4] Dang kiem tra ket noi SQL Server & khoi tao schema EnglishFlashcardDB...'
Push-Location $backendDir
try {
  & $nodeExe 'src\db\initDb.js'
  if ($LASTEXITCODE -ne 0) {
    throw 'Ket noi SQL Server hoac chay db:init that bai. Hay kiem tra DB_SERVER, DB_PORT, DB_USER, DB_PASSWORD trong .env.'
  }
} finally {
  Pop-Location
}

# 3. Resolve NSSM or build built-in .NET Service Host (100% offline fallback)
$nssmExe = Join-Path $toolsDir 'nssm.exe'
if (-not (Test-Path $nssmExe)) {
  $nssmCmd = Get-Command nssm -ErrorAction SilentlyContinue
  if ($nssmCmd) { $nssmExe = $nssmCmd.Source }
}

$hostExe = Join-Path $toolsDir 'EnglishCoachServiceHost.exe'
$useNssm = Test-Path $nssmExe

if (-not $useNssm -and -not (Test-Path $hostExe)) {
  Write-Output '[3/4] Dang tao Windows Service Host native (.NET Framework)...'
  $csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
  if (-not (Test-Path $csc)) {
    $csc = 'C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe'
  }
  if (-not (Test-Path $csc)) {
    throw 'Khong tim thay nssm.exe hoac .NET csc.exe de dang ky Windows Service.'
  }

  $csPath = Join-Path $toolsDir 'ServiceHost.cs'
  $csCode = @'
using System;
using System.Diagnostics;
using System.IO;
using System.ServiceProcess;
using System.Text;
using System.Threading;

public class EnglishCoachServiceHost : ServiceBase
{
    private Process _proc;
    private volatile bool _stopping = false;
    private readonly string _workDir;
    private readonly string _nodeExe;
    private readonly string _scriptRel;
    private readonly string _logDir;

    public EnglishCoachServiceHost(string svcName, string nodeExe, string workDir, string scriptRel)
    {
        ServiceName = svcName;
        _nodeExe = nodeExe;
        _workDir = workDir;
        _scriptRel = scriptRel;
        _logDir = Path.Combine(workDir, "logs");
        CanStop = true;
        CanShutdown = true;
    }

    protected override void OnStart(string[] args)
    {
        Directory.CreateDirectory(_logDir);
        _stopping = false;
        Thread t = new Thread(RunLoop) { IsBackground = true };
        t.Start();
    }

    private void RunLoop()
    {
        string outLog = Path.Combine(_logDir, "service-stdout.log");
        string errLog = Path.Combine(_logDir, "service-stderr.log");

        while (!_stopping)
        {
            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = _nodeExe,
                    Arguments = _scriptRel,
                    WorkingDirectory = _workDir,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    StandardOutputEncoding = Encoding.UTF8,
                    StandardErrorEncoding = Encoding.UTF8
                };

                using (var proc = new Process { StartInfo = psi })
                {
                    _proc = proc;
                    proc.OutputDataReceived += (s, e) => { if (e.Data != null) AppendLine(outLog, e.Data); };
                    proc.ErrorDataReceived += (s, e) => { if (e.Data != null) AppendLine(errLog, e.Data); };
                    proc.Start();
                    proc.BeginOutputReadLine();
                    proc.BeginErrorReadLine();
                    proc.WaitForExit();
                }
            }
            catch (Exception ex)
            {
                AppendLine(errLog, "[" + DateTime.Now.ToString("s") + "] Host error: " + ex.Message);
            }
            finally
            {
                _proc = null;
            }

            if (!_stopping) Thread.Sleep(2000);
        }
    }

    private static void AppendLine(string path, string line)
    {
        try { File.AppendAllText(path, line + Environment.NewLine, Encoding.UTF8); } catch { }
    }

    protected override void OnStop()
    {
        _stopping = true;
        try
        {
            var p = _proc;
            if (p != null && !p.HasExited)
            {
                p.Kill();
                p.WaitForExit(4000);
            }
        }
        catch { }
    }

    protected override void OnShutdown()
    {
        OnStop();
    }

    public static void Main(string[] args)
    {
        if (args.Length < 4) return;
        ServiceBase.Run(new EnglishCoachServiceHost(args[0], args[1], args[2], args[3]));
    }
}
'@
  Set-Content -Path $csPath -Value $csCode -Encoding UTF8
  & $csc /nologo /target:exe /out:$hostExe /reference:System.ServiceProcess.dll $csPath
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $hostExe)) {
    throw 'Bien dich EnglishCoachServiceHost.exe that bai.'
  }
  Remove-Item $csPath -ErrorAction SilentlyContinue
} else {
  Write-Output '[3/4] Da san sang Service Host.'
}

# 4. Register service cleanly in services.msc
$existingSvc = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if ($existingSvc) {
  Write-Output "[4/4] Dang cap nhat Service $ServiceName cu..."
  try { Stop-Service -Name $ServiceName -Force -ErrorAction SilentlyContinue } catch {}
  Start-Sleep -Seconds 2
  if ($useNssm) {
    & $nssmExe remove $ServiceName confirm | Out-Null
  } else {
    & sc.exe delete $ServiceName | Out-Null
  }
  Start-Sleep -Seconds 2
} else {
  Write-Output "[4/4] Dang dang ky Windows Service '$ServiceName' vao services.msc..."
}

$isLocalDb = $dbServer -in @('localhost', '127.0.0.1', '.', '(local)')
$hasLocalSql = $isLocalDb -and [bool](Get-Service -Name 'MSSQLSERVER' -ErrorAction SilentlyContinue)

if ($useNssm) {
  & $nssmExe install $ServiceName "$nodeExe" "src\index.js"
  & $nssmExe set $ServiceName AppDirectory "$backendDir"
  & $nssmExe set $ServiceName DisplayName "EnglishCoach Backend API (Node.js :$port)"
  & $nssmExe set $ServiceName Description "Node.js Express REST API & AI Coach for EnglishCoach Web App"
  & $nssmExe set $ServiceName Start SERVICE_AUTO_START
  & $nssmExe set $ServiceName AppStdout "$logsDir\service-stdout.log"
  & $nssmExe set $ServiceName AppStderr "$logsDir\service-stderr.log"
  & $nssmExe set $ServiceName AppRotateFiles 1
  & $nssmExe set $ServiceName AppRotateOnline 1
  & $nssmExe set $ServiceName AppRotateBytes 10485760
  & $nssmExe set $ServiceName AppExit Default Restart
  & $nssmExe set $ServiceName AppRestartDelay 2000
  if ($hasLocalSql) {
    & $nssmExe set $ServiceName DependOnService MSSQLSERVER
  }
} else {
  $cleanBackendDir = $backendDir.TrimEnd('\')
  $binCmd = "`"$hostExe`" `"$ServiceName`" `"$nodeExe`" `"$cleanBackendDir`" `"src\index.js`""
  New-Service -Name $ServiceName `
    -BinaryPathName $binCmd `
    -DisplayName "EnglishCoach Backend API (Node.js :$port)" `
    -Description "Node.js Express REST API & AI Coach for EnglishCoach Web App" `
    -StartupType Automatic | Out-Null
  & sc.exe failure $ServiceName reset= 86400 actions= restart/2000/restart/2000/restart/5000 | Out-Null
  if ($hasLocalSql) {
    & sc.exe config $ServiceName depend= MSSQLSERVER | Out-Null
  }
}

Start-Service -Name $ServiceName
$healthy = $false
for ($i = 0; $i -lt 15; $i++) {
  Start-Sleep -Seconds 1
  try {
    $resp = Invoke-RestMethod -Uri "http://127.0.0.1:$port/api/health" -TimeoutSec 2
    if ($resp -and $resp.ok) {
      $healthy = $true
      break
    }
  } catch {
    # Wait for Node API warmup
  }
}

$svc = Get-Service -Name $ServiceName
Write-Output ''
Write-Output '============================================================'
Write-Output "Service Name : $($svc.Name) ($($svc.Status))"
Write-Output "Startup Type : Automatic (chay ngam 24/7 trong services.msc)"
Write-Output "API Health   : http://127.0.0.1:$port/api/health (healthy=$healthy)"
Write-Output "Logs Folder  : $logsDir"
Write-Output '============================================================'
