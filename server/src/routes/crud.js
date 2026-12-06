import { Router } from 'express';
import { db } from '../db.js';
import { HttpError, parseId, validate } from '../validate.js';

export function crudRouter({ table, fields, orderBy }) {
  const columns = Object.keys(fields);
  const router = Router();

  const find = (id) => {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
    if (!row) throw new HttpError(404, 'Record not found');
    return row;
  };

  router.get('/', (req, res) => {
    res.json(db.prepare(`SELECT * FROM ${table} ORDER BY ${orderBy}`).all());
  });

  router.get('/:id', (req, res) => {
    res.json(find(parseId(req.params.id)));
  });

  router.post('/', (req, res) => {
    const data = validate(req.body, fields);
    const { lastInsertRowid } = db
      .prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
      .run(...columns.map((c) => data[c]));
    res.status(201).json(find(lastInsertRowid));
  });

  router.put('/:id', (req, res) => {
    const id = parseId(req.params.id);
    find(id);
    const data = validate(req.body, fields);
    db.prepare(`UPDATE ${table} SET ${columns.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`)
      .run(...columns.map((c) => data[c]), id);
    res.json(find(id));
  });

  router.delete('/:id', (req, res) => {
    const id = parseId(req.params.id);
    find(id);
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
    res.status(204).end();
  });

  return router;
}
