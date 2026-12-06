import { Router } from 'express';
import { db } from '../db.js';
import { HttpError, parseId, validate } from '../validate.js';

const fields = {
  body: { label: 'Comment', required: true, maxLength: 2000 },
  author_id: { label: 'Author', type: 'int' },
};

const baseQuery = `
  SELECT c.*, u.name AS author_name
  FROM comments c LEFT JOIN users u ON u.id = c.author_id`;

function find(id) {
  const comment = db.prepare(`${baseQuery} WHERE c.id = ?`).get(id);
  if (!comment) throw new HttpError(404, 'Comment not found');
  return comment;
}

export const commentsRouter = Router();

commentsRouter.get('/tasks/:taskId/comments', (req, res) => {
  const taskId = parseId(req.params.taskId);
  res.json(db.prepare(`${baseQuery} WHERE c.task_id = ? ORDER BY c.created_at, c.id`).all(taskId));
});

commentsRouter.post('/tasks/:taskId/comments', (req, res) => {
  const taskId = parseId(req.params.taskId);
  if (!db.prepare('SELECT 1 FROM tasks WHERE id = ?').get(taskId)) throw new HttpError(404, 'Task not found');
  const data = validate(req.body, fields);
  const { lastInsertRowid } = db
    .prepare('INSERT INTO comments (task_id, author_id, body) VALUES (?, ?, ?)')
    .run(taskId, data.author_id, data.body);
  res.status(201).json(find(lastInsertRowid));
});

commentsRouter.put('/comments/:id', (req, res) => {
  const id = parseId(req.params.id);
  find(id);
  const data = validate(req.body, fields);
  db.prepare('UPDATE comments SET body = ?, author_id = ? WHERE id = ?').run(data.body, data.author_id, id);
  res.json(find(id));
});

commentsRouter.delete('/comments/:id', (req, res) => {
  const id = parseId(req.params.id);
  find(id);
  db.prepare('DELETE FROM comments WHERE id = ?').run(id);
  res.status(204).end();
});
