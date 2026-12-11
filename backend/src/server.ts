import 'dotenv/config';
import { pool } from './db/pool.js';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 4000);
const taxRate = Number(process.env.TAX_RATE ?? 0.08);

createApp(pool, { taxRate, corsOrigin: process.env.CORS_ORIGIN }).listen(port, () => {
  console.log(`Brew & Bite API listening on :${port}`);
});
