import fs from 'node:fs/promises';
import path from 'node:path';
import { pool, closePool } from './pool.js';

export async function runMigrations(): Promise<void> {
  const migrationsDir = path.resolve(process.cwd(), 'src/db/migrations');
  const files = (await fs.readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf-8');
    await pool.query(sql);
  }
}

if (require.main === module) {
  runMigrations()
    .then(async () => {
      console.log('Migrations executed successfully');
      await closePool();
    })
    .catch(async (err) => {
      console.error('Migration failed:', err);
      await closePool();
      process.exit(1);
    });
}
