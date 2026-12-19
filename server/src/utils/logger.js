import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_LOG_DIR = path.resolve(__dirname, '../../logs');

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pad3(n) {
  return String(n).padStart(3, '0');
}

function formatLocalParts(date = new Date()) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const mins = pad2(date.getMinutes());
  const secs = pad2(date.getSeconds());
  const ms = pad3(date.getMilliseconds());
  return {
    dateStr: `${year}-${month}-${day}`,
    timestamp: `${year}-${month}-${day} ${hours}:${mins}:${secs}.${ms}`
  };
}

export function getLogDir() {
  const configured = (process.env.LOG_DIR || '').trim();
  return configured ? path.resolve(configured) : DEFAULT_LOG_DIR;
}

function appendLine(fileName, line) {
  try {
    const dir = getLogDir();
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, fileName), `${line}\n`, 'utf8');
  } catch (err) {
    process.stderr.write(`[LoggerWriteError] ${err?.message || err}\n`);
  }
}

function serializeExtra(extra) {
  if (extra === undefined || extra === null) return '';
  if (extra instanceof Error) {
    return `\n${extra.stack || extra.message}`;
  }
  if (typeof extra === 'string') {
    return extra ? ` | ${extra}` : '';
  }
  try {
    return ` | ${JSON.stringify(extra)}`;
  } catch {
    return ` | ${String(extra)}`;
  }
}

export function logInfo(tag, message, meta) {
  const { dateStr, timestamp } = formatLocalParts();
  const line = `[${timestamp}] [INFO] [${tag}] ${message}${serializeExtra(meta)}`;
  appendLine(`app-${dateStr}.log`, line);
  process.stdout.write(`${line}\n`);
}

export function logWarn(tag, message, meta) {
  const { dateStr, timestamp } = formatLocalParts();
  const line = `[${timestamp}] [WARN] [${tag}] ${message}${serializeExtra(meta)}`;
  appendLine(`app-${dateStr}.log`, line);
  process.stderr.write(`${line}\n`);
}

export function logError(tag, message, errOrMeta) {
  const { dateStr, timestamp } = formatLocalParts();
  const line = `[${timestamp}] [ERROR] [${tag}] ${message}${serializeExtra(errOrMeta)}`;
  appendLine(`error-${dateStr}.log`, line);
  appendLine(`app-${dateStr}.log`, line);
  process.stderr.write(`${line}\n`);
}

export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const { dateStr, timestamp } = formatLocalParts();
    const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '-';
    const line = `[${timestamp}] [HTTP] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs.toFixed(1)}ms) ip=${ip}`;
    appendLine(`app-${dateStr}.log`, line);
    if (res.statusCode >= 500) {
      appendLine(`error-${dateStr}.log`, line);
    }
  });
  next();
}
