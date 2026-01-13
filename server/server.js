import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, sanitizeInt, sanitizeName } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const db = openDb();

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

const PUBLIC_DIR = path.join(__dirname, '..', 'web');
app.use(express.static(PUBLIC_DIR, { extensions: ['html'] }));

app.get('/api/leaderboard', (req, res) => {
  const limit = sanitizeInt(req.query.limit, { min: 1, max: 50 }) ?? 10;
  const rows = db
    .prepare(
      `
      SELECT name, score, level, created_at AS createdAt
      FROM scores
      ORDER BY score DESC, created_at ASC
      LIMIT ?
    `
    )
    .all(limit);
  res.json({ ok: true, rows });
});

app.post('/api/score', (req, res) => {
  const name = sanitizeName(req.body?.name);
  const score = sanitizeInt(req.body?.score, { min: 0, max: 10_000_000 });
  const level = sanitizeInt(req.body?.level, { min: 1, max: 10 });

  if (!name || score === null || level === null) {
    return res.status(400).json({ ok: false, error: 'Invalid payload' });
  }

  db.prepare('INSERT INTO scores (name, score, level, created_at) VALUES (?, ?, ?, ?)').run(
    name,
    score,
    level,
    Date.now()
  );

  return res.json({ ok: true });
});

app.get('/healthz', (req, res) => res.type('text').send('ok'));

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

