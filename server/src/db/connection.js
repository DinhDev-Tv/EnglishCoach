import { createRequire } from 'node:module';
import { config } from '../config.js';

const require = createRequire(import.meta.url);

export const sql =
  config.db.driver === 'tedious' ? require('mssql') : require('mssql/msnodesqlv8');

const pools = new Map();

function buildPoolConfig(databaseName) {
  if (config.db.driver === 'tedious') {
    return {
      server: config.db.server,
      port: config.db.port,
      database: databaseName,
      user: config.db.user,
      password: config.db.password,
      options: {
        encrypt: false,
        trustServerCertificate: true
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
      }
    };
  }

  return {
    connectionString: `Driver={${config.db.odbcDriver}};Server=${config.db.server};Database=${databaseName};Trusted_Connection=Yes;TrustServerCertificate=Yes;`,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000
    }
  };
}

export async function getPool(databaseName = config.db.database) {
  const existing = pools.get(databaseName);
  if (existing && existing.connected) {
    return existing;
  }

  if (existing) {
    pools.delete(databaseName);
  }

  const pool = new sql.ConnectionPool(buildPoolConfig(databaseName));
  pool.on('error', (err) => {
    console.error(`[DB Pool Error:${databaseName}]`, err?.message || err);
    pools.delete(databaseName);
  });

  await pool.connect();
  pools.set(databaseName, pool);
  return pool;
}

export async function closeAllPools() {
  for (const [name, pool] of pools.entries()) {
    try {
      await pool.close();
    } catch (err) {
      console.error(`[DB Close Error:${name}]`, err?.message || err);
    } finally {
      pools.delete(name);
    }
  }
}
