import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getGeminiHealth,
  handleBalanceAdvice,
  handleGenerateAsset,
  handleGenerateGame,
  handleVerifyGemini,
} from './lib/geminiHandlers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', async (req, res) => {
    if (req.query?.verify === '1' || req.query?.verify === 'true') {
      const result = await handleVerifyGemini();
      res.status(result.status).json(result.body);
      return;
    }
    const result = getGeminiHealth();
    res.status(result.status).json(result.body);
  });

  app.post('/api/generate-game', async (req, res) => {
    const result = await handleGenerateGame(req.body ?? {});
    res.status(result.status).json(result.body);
  });

  app.post('/api/balance-advice', async (req, res) => {
    const result = await handleBalanceAdvice(req.body ?? {});
    res.status(result.status).json(result.body);
  });

  app.post('/api/generate-asset', async (req, res) => {
    const result = await handleGenerateAsset(req.body ?? {});
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GameForge AI server running on http://localhost:${PORT}`);
  });
}

startServer();
