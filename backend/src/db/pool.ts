import 'dotenv/config';
import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// pg returns NUMERIC as string by default; money is parsed explicitly in the model.
