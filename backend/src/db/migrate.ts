import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

export const schemaSql = () =>
  readFile(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8');

const run = async () => {
  await pool.query(await schemaSql());
  console.log('Schema applied.');
  await pool.end();
};

// Only run when invoked directly (npm run migrate), not when imported by tests.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
