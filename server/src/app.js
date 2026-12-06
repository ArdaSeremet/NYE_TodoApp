import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crudRouter } from './routes/crud.js';
import { tasksRouter } from './routes/tasks.js';
import { commentsRouter } from './routes/comments.js';

export const app = express();
app.use(express.json());

app.use('/api/users', crudRouter({
  table: 'users',
  orderBy: 'name',
  fields: {
    name: { label: 'Name', required: true, maxLength: 100 },
    email: {
      label: 'Email',
      required: true,
      maxLength: 200,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      patternMessage: 'Email address is invalid',
    },
  },
}));

app.use('/api/projects', crudRouter({
  table: 'projects',
  orderBy: 'name',
  fields: {
    name: { label: 'Name', required: true, maxLength: 100 },
    description: { label: 'Description', maxLength: 2000 },
  },
}));

app.use('/api/tags', crudRouter({
  table: 'tags',
  orderBy: 'name',
  fields: {
    name: { label: 'Name', required: true, maxLength: 50 },
    color: {
      label: 'Color',
      required: true,
      pattern: /^#[0-9a-fA-F]{6}$/,
      patternMessage: 'Color must be a hex value like #ff0000',
    },
  },
}));

app.use('/api/tasks', tasksRouter);
app.use('/api', commentsRouter);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

const clientDist = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'client', 'dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*path}', (req, res) => res.sendFile(join(clientDist, 'index.html')));
}

app.use((err, req, res, next) => {
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  const message = String(err.message);
  if (message.includes('UNIQUE constraint failed')) {
    return res.status(409).json({ error: 'A record with this value already exists' });
  }
  if (message.includes('FOREIGN KEY constraint failed')) {
    return res.status(400).json({ error: 'A referenced record does not exist' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
