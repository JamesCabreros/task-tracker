import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') });

const app = express();
app.use(cors());
app.use(express.json());

const dbHost = process.env.DB_HOST || '127.0.0.1';
const db = await mysql.createPool({
  host: dbHost,
  port: Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || process.env.MYSQL_ROOT_PASSWORD,
  database: process.env.MYSQL_DATABASE || 'task_tracker',
  allowPublicKeyRetrieval: dbHost === '127.0.0.1' || dbHost === 'localhost',
});

// Express 4 doesn't catch async errors, so wrap handlers
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

app.get('/health', (req, res) => res.json({ ok: true }));

app.get('/tasks', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT t.id, t.title, t.status, t.due_date, u.name AS owner
     FROM tasks t JOIN users u ON u.id = t.user_id`
  );
  res.json(rows);
}));

app.get('/tasks/:id', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
  res.json(rows[0]);
}));

app.post('/tasks', wrap(async (req, res) => {
  const { title, user_id = 1, due_date = null } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
  const [result] = await db.query(
    'INSERT INTO tasks (user_id, title, due_date) VALUES (?, ?, ?)',
    [user_id, title.trim(), due_date]
  );
  res.status(201).json({ id: result.insertId, title: title.trim(), status: 'todo' });
}));

app.put('/tasks/:id', wrap(async (req, res) => {
  const { title, status } = req.body;
  if (status && !['todo', 'done'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const [result] = await db.query(
    'UPDATE tasks SET title = COALESCE(?, title), status = COALESCE(?, status) WHERE id = ?',
    [title ?? null, status ?? null, req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
  res.json({ message: 'Updated' });
}));

app.delete('/tasks/:id', wrap(async (req, res) => {
  const [result] = await db.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
}));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(3000, () => console.log('API on http://localhost:3000'));