import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { initDb } from './db/initDb.js';
import { getLogDir, logError, logInfo, requestLogger } from './utils/logger.js';
import authRoutes from './routes/auth.js';
import decksRoutes from './routes/decks.js';
import cardsRoutes from './routes/cards.js';
import studyRoutes from './routes/study.js';
import methodsRoutes from './routes/methods.js';
import grammarRoutes from './routes/grammar.js';
import coursesRoutes from './routes/courses.js';
import listeningRoutes from './routes/listening.js';
import conversationsRoutes from './routes/conversations.js';
import itEnglishRoutes from './routes/itEnglish.js';
import sessionsRoutes from './routes/sessions.js';
import ttsRoutes from './routes/tts.js';
import roadmapRoutes from './routes/roadmap.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadDeployInfo() {
  const deployInfoPath = path.resolve(__dirname, '../deploy-info.json');
  try {
    if (fs.existsSync(deployInfoPath)) {
      return JSON.parse(fs.readFileSync(deployInfoPath, 'utf8'));
    }
  } catch {
    // Ignore malformed deploy metadata
  }
  return null;
}

const deployInfo = loadDeployInfo();
const app = express();

app.use(cors());
app.use(express.json({ limit: '6mb' }));
app.use(requestLogger);

app.get('/', (_req, res) => {
  return res.json({
    ok: true,
    service: 'english-coach-api',
    health: '/api/health',
    port: config.port,
    deployMode: config.deployMode,
    publishedAt: deployInfo?.publishedAt || null,
    logDir: getLogDir()
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await initDb();
    return res.json({
      ok: true,
      service: 'english-coach-api',
      database: config.db.database,
      driver: config.db.driver,
      port: config.port,
      deployMode: config.deployMode,
      publishedAt: deployInfo?.publishedAt || null,
      reason: deployInfo?.reason || null,
      logDir: getLogDir()
    });
  } catch (err) {
    logError('HEALTH', 'Database unavailable on /api/health', err);
    return res.status(503).json({
      ok: false,
      status: 'starting',
      error: err?.message || 'Database unavailable'
    });
  }
});

app.use('/api/tts', ttsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/decks', decksRoutes);
app.use('/api', cardsRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/methods', methodsRoutes);
app.use('/api/grammar', grammarRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/listening', listeningRoutes);
app.use('/api/conversations', conversationsRoutes);
app.use('/api/it-english', itEnglishRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/roadmap', roadmapRoutes);

app.use((err, req, res, _next) => {
  logError('API', `Unhandled error on ${req.method} ${req.originalUrl}`, err);
  const msg = String(err?.message || '');
  const isDbStartingError =
    err?.name === 'ConnectionError' ||
    err?.code === 'ESOCKET' ||
    /Server is not found or not accessible|Login failed|Failed to connect to/i.test(msg);
  if (isDbStartingError) {
    return res.status(503).json({
      error: 'SQL Server đang khởi động sau khi bật máy. Vui lòng đợi 5–10 giây rồi bấm thử lại!'
    });
  }
  return res.status(500).json({
    error: msg || 'Đã xảy ra lỗi hệ thống.'
  });
});

process.on('unhandledRejection', (err) => {
  logError('PROCESS', 'Unhandled promise rejection', err);
});

process.on('uncaughtException', (err) => {
  logError('PROCESS', 'Uncaught exception', err);
});

async function initDbWithRetry(intervalMs = 3000) {
  let attempt = 0;
  while (true) {
    attempt += 1;
    try {
      await initDb();
      logInfo('DB', `Database [${config.db.database}] ready (attempt ${attempt})`);
      return;
    } catch (err) {
      logError('DB', `Init attempt #${attempt} failed; retrying in ${intervalMs}ms`, err);
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }
}

app.listen(config.port, () => {
  logInfo(
    'SERVER',
    `English Coach API (${config.deployMode}) listening at http://localhost:${config.port}`,
    { logDir: getLogDir(), publishedAt: deployInfo?.publishedAt || null }
  );
  void initDbWithRetry();
});
