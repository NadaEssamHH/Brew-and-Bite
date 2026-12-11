import express from 'express';
import cors from 'cors';
import menuRoutes from './routes/menuRoutes.js';
import { ensureMenuFile } from './services/menuStore.js';

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'brew-and-bite-api' });
});

app.use('/api/menu', menuRoutes);

// 404 fallback for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  await ensureMenuFile();
  app.listen(PORT, () => {
    console.log(`Brew & Bite API server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Brew & Bite API server:', err);
  process.exit(1);
});
