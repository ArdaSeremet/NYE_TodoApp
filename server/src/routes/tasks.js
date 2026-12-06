import { Router } from 'express';
import { db, transaction } from '../db.js';
import { HttpError, parseId, validate } from '../validate.js';

export const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];

const fields = {
  title: { label: 'Title', required: true, maxLength: 200 },
  description: { label: 'Description', maxLength: 5000 },
  status: { label: 'Status', required: true, oneOf: STATUSES },
  due_date: { label: 'Due date', pattern: /^\d{4}-\d{2}-\d{2}$/, patternMessage: 'Due date must be YYYY-MM-DD' },
  project_id: { label: 'Project', required: true, type: 'int' },
  assignee_id: { label: 'Assignee', type: 'int' },
};
const columns = Object.keys(fields);

const baseQuery = `
  SELECT t.*, p.name AS project_name, u.name AS assignee_name
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  LEFT JOIN users u ON u.id = t.assignee_id`;

function withTags(tasks) {
  if (tasks.length === 0) return tasks;
  const ids = tasks.map((t) => t.id);
  const rows = db.prepare(`
    SELECT tt.task_id, tg.id, tg.name, tg.color
    FROM task_tags tt JOIN tags tg ON tg.id = tt.tag_id
    WHERE tt.task_id IN (${ids.map(() => '?').join(', ')})
    ORDER BY tg.name`).all(...ids);
  for (const task of tasks) {
    task.tags = rows.filter((r) => r.task_id === task.id).map(({ id, name, color }) => ({ id, name, color }));
  }
  return tasks;
}

function find(id) {
  const task = db.prepare(`${baseQuery} WHERE t.id = ?`).get(id);
  if (!task) throw new HttpError(404, 'Task not found');
  return withTags([task])[0];
}

function parseTagIds(body) {
  const tagIds = body?.tag_ids ?? [];
  if (!Array.isArray(tagIds) || !tagIds.every((id) => Number.isInteger(id) && id > 0)) {
    throw new HttpError(400, 'Tags must be a list of tag ids');
  }
  return [...new Set(tagIds)];
}

function setTags(taskId, tagIds) {
  db.prepare('DELETE FROM task_tags WHERE task_id = ?').run(taskId);
  const insert = db.prepare('INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)');
  for (const tagId of tagIds) insert.run(taskId, tagId);
}

export const tasksRouter = Router();

tasksRouter.get('/', (req, res) => {
  const where = [];
  const params = [];
  const { status, project_id, assignee_id, tag_id, q } = req.query;

  if (status) {
    where.push('t.status = ?');
    params.push(status);
  }
  if (project_id) {
    where.push('t.project_id = ?');
    params.push(parseId(project_id));
  }
  if (assignee_id === 'none') {
    where.push('t.assignee_id IS NULL');
  } else if (assignee_id) {
    where.push('t.assignee_id = ?');
    params.push(parseId(assignee_id));
  }
  if (tag_id) {
    where.push('EXISTS (SELECT 1 FROM task_tags tt WHERE tt.task_id = t.id AND tt.tag_id = ?)');
    params.push(parseId(tag_id));
  }
  if (q) {
    where.push('(t.title LIKE ? OR t.description LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }

  const sql = `${baseQuery}
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY CASE t.status WHEN 'TODO' THEN 0 WHEN 'IN_PROGRESS' THEN 1 ELSE 2 END,
             t.due_date IS NULL, t.due_date, t.id`;
  res.json(withTags(db.prepare(sql).all(...params)));
});

tasksRouter.get('/:id', (req, res) => {
  res.json(find(parseId(req.params.id)));
});

tasksRouter.post('/', (req, res) => {
  const data = validate(req.body, fields);
  const tagIds = parseTagIds(req.body);
  const id = transaction(() => {
    const { lastInsertRowid } = db
      .prepare(`INSERT INTO tasks (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
      .run(...columns.map((c) => data[c]));
    setTags(lastInsertRowid, tagIds);
    return lastInsertRowid;
  });
  res.status(201).json(find(id));
});

tasksRouter.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  find(id);
  const data = validate(req.body, fields);
  const tagIds = parseTagIds(req.body);
  transaction(() => {
    db.prepare(`UPDATE tasks SET ${columns.map((c) => `${c} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .run(...columns.map((c) => data[c]), id);
    setTags(id, tagIds);
  });
  res.json(find(id));
});

tasksRouter.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  find(id);
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  res.status(204).end();
});
