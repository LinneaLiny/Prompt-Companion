/**
 * Prompt Companion Backend
 * POST /generate, POST /revise, CORS for localhost, basic rate limit.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { registerRoutes } from './routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limit: simple in-memory, 60 requests per minute per IP
const rateLimit = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 60;

function rateLimitMiddleware(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let record = rateLimit.get(ip);
  if (!record) {
    record = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateLimit.set(ip, record);
  }
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + RATE_WINDOW_MS;
  }
  record.count++;
  if (record.count > RATE_MAX) {
    return res.status(429).send('Too many requests');
  }
  next();
}

app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'https://localhost:3000',
      'chrome-extension://*',
      'moz-extension://*',
    ],
    credentials: true,
  })
);
app.use(express.json());
app.use(rateLimitMiddleware);

registerRoutes(app);

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Prompt Companion API running at http://localhost:${PORT}`);
});
