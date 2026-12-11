import { Pool } from 'pg';
import { env } from '../config/env.js';

const connectionString =
  env.nodeEnv === 'test' ? env.testDatabaseUrl : env.databaseUrl;

export const pool = new Pool({
  connectionString,
});

export async function closePool(): Promise<void> {
  await pool.end();
}
