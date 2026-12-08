import pg from 'pg';
import { buildInitialSeedData } from './seedData.js';

const { Pool } = pg;

const PG_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

// Keep in-memory store across warm invocations when no Postgres URL is set yet
const globalKey = '__fkiSimutuMemStore';
if (!globalThis[globalKey]) {
  globalThis[globalKey] = null;
}

let pgPool = null;
let initPromise = null;

function getPool() {
  if (!PG_URL) return null;
  if (!pgPool) {
    const isLocal = /localhost|127\.0\.0\.1/i.test(PG_URL);
    pgPool = new Pool({
      connectionString: PG_URL,
      max: 5,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return pgPool;
}

export function isPersistentDbConfigured() {
  return Boolean(PG_URL);
}

/**
 * Simple relational table schema stored in PostgreSQL as JSONB + indexed id
 * or typed columns, keeping zero-migration friction across deployments.
 */
const TABLES = [
  'users',
  'personal_access_tokens',
  'academic_periods',
  'api_integrations',
  'evaluation_records',
  'follow_up_actions',
  'report_versions',
  'class_lectures',
  'lecturer_outputs',
  'generated_reports',
  'stored_files',
];

async function initPostgres(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fki_records (
      tbl TEXT NOT NULL,
      id BIGINT NOT NULL,
      data JSONB NOT NULL,
      PRIMARY KEY (tbl, id)
    );
  `);
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_fki_records_tbl ON fki_records (tbl);
  `);

  const res = await pool.query(`SELECT COUNT(*)::int AS cnt FROM fki_records WHERE tbl = 'users'`);
  if ((res.rows[0]?.cnt || 0) === 0) {
    const seed = buildInitialSeedData();
    for (const tbl of TABLES) {
      const rows = seed[tbl] || [];
      for (const row of rows) {
        await pool.query(
          `INSERT INTO fki_records (tbl, id, data) VALUES ($1, $2, $3::jsonb) ON CONFLICT (tbl, id) DO NOTHING`,
          [tbl, Number(row.id), JSON.stringify(row)]
        );
      }
    }
  }
}

export async function ensureDbReady() {
  const pool = getPool();
  if (!pool) {
    if (!globalThis[globalKey]) {
      globalThis[globalKey] = buildInitialSeedData();
    }
    return { mode: 'memory', pool: null, mem: globalThis[globalKey] };
  }

  if (!initPromise) {
    initPromise = initPostgres(pool).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return { mode: 'postgres', pool, mem: null };
}

export async function getAll(tbl) {
  const { mode, pool, mem } = await ensureDbReady();
  if (mode === 'memory') {
    return (mem[tbl] || []).map((r) => ({ ...r }));
  }
  const res = await pool.query(`SELECT id, data FROM fki_records WHERE tbl = $1 ORDER BY id ASC`, [tbl]);
  return res.rows.map((r) => ({ ...r.data, id: Number(r.id) }));
}

export async function findById(tbl, id) {
  const numId = Number(id);
  if (!Number.isFinite(numId)) return null;
  const { mode, pool, mem } = await ensureDbReady();
  if (mode === 'memory') {
    const found = (mem[tbl] || []).find((r) => Number(r.id) === numId);
    return found ? { ...found } : null;
  }
  const res = await pool.query(`SELECT id, data FROM fki_records WHERE tbl = $1 AND id = $2 LIMIT 1`, [tbl, numId]);
  if (!res.rows.length) return null;
  return { ...res.rows[0].data, id: Number(res.rows[0].id) };
}

export async function insertRow(tbl, payload) {
  const { mode, pool, mem } = await ensureDbReady();
  const nowIso = new Date().toISOString();

  if (mode === 'memory') {
    const list = mem[tbl] || (mem[tbl] = []);
    const nextId = list.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
    const row = {
      created_at: nowIso,
      updated_at: nowIso,
      ...payload,
      id: nextId,
    };
    list.push(row);
    return { ...row };
  }

  const maxRes = await pool.query(`SELECT COALESCE(MAX(id), 0)::bigint AS max_id FROM fki_records WHERE tbl = $1`, [tbl]);
  const nextId = Number(maxRes.rows[0]?.max_id || 0) + 1;
  const row = {
    created_at: nowIso,
    updated_at: nowIso,
    ...payload,
    id: nextId,
  };
  await pool.query(
    `INSERT INTO fki_records (tbl, id, data) VALUES ($1, $2, $3::jsonb)`,
    [tbl, nextId, JSON.stringify(row)]
  );
  return { ...row };
}

export async function updateById(tbl, id, patch) {
  const numId = Number(id);
  const existing = await findById(tbl, numId);
  if (!existing) return null;

  const updated = {
    ...existing,
    ...patch,
    id: numId,
    updated_at: new Date().toISOString(),
  };

  const { mode, pool, mem } = await ensureDbReady();
  if (mode === 'memory') {
    const idx = mem[tbl].findIndex((r) => Number(r.id) === numId);
    if (idx !== -1) mem[tbl][idx] = updated;
    return { ...updated };
  }

  await pool.query(
    `UPDATE fki_records SET data = $3::jsonb WHERE tbl = $1 AND id = $2`,
    [tbl, numId, JSON.stringify(updated)]
  );
  return { ...updated };
}

export async function deleteById(tbl, id) {
  const numId = Number(id);
  const { mode, pool, mem } = await ensureDbReady();
  if (mode === 'memory') {
    const before = (mem[tbl] || []).length;
    mem[tbl] = (mem[tbl] || []).filter((r) => Number(r.id) !== numId);
    return mem[tbl].length < before;
  }
  const res = await pool.query(`DELETE FROM fki_records WHERE tbl = $1 AND id = $2`, [tbl, numId]);
  return res.rowCount > 0;
}

export async function deleteWhere(tbl, predicate) {
  const rows = await getAll(tbl);
  const matching = rows.filter(predicate);
  for (const r of matching) {
    await deleteById(tbl, r.id);
  }
  return matching.length;
}
