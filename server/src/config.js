import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const candidateEnvPaths = [
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '../../.env')
];
const envPath = candidateEnvPaths.find((p) => fs.existsSync(p)) || candidateEnvPaths[1];

dotenv.config({ path: envPath });

export const config = {
  port: Number(process.env.PORT || 4000),
  deployMode: process.env.DEPLOY_MODE || 'dev',
  jwtSecret: process.env.JWT_SECRET || 'english-coach-local-mvp-secret-change-me',
  defaultMcpUsername: process.env.DEFAULT_MCP_USERNAME || 'student',
  geminiApiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
  db: {
    driver: (process.env.DB_DRIVER || 'msnodesqlv8').toLowerCase(),
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME || 'EnglishFlashcardDB',
    odbcDriver: process.env.DB_ODBC_DRIVER || 'ODBC Driver 17 for SQL Server',
    port: Number(process.env.DB_PORT || 1433),
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || ''
  }
};
