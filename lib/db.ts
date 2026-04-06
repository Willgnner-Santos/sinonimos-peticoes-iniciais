import 'server-only'
import { Pool, QueryResultRow } from 'pg'

const requiredVars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const
for (const key of requiredVars) {
  if (!process.env[key]) {
    console.warn(`[db] Variavel ausente: ${key}`)
  }
}

const globalForPg = globalThis as unknown as { pool?: Pool }

function buildSsl() {
  const raw = (process.env.DB_SSL || 'false').toLowerCase()
  if (raw === 'true') {
    return { rejectUnauthorized: false }
  }
  return undefined
}

export const pool =
  globalForPg.pool ||
  new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 12,
    ssl: buildSsl(),
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPg.pool = pool
}

export function getSchema() {
  const schema = process.env.DB_SCHEMA || 'public'
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) {
    throw new Error(`DB_SCHEMA invalido: ${schema}`)
  }
  return schema
}

export async function sql<T extends QueryResultRow = any>(query: string, params: unknown[] = []) {
  const result = await pool.query<T>(query, params)
  return result.rows
}
