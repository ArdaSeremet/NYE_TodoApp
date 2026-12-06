import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dbPath = process.env.DB_PATH ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'tasks.db');
mkdirSync(dirname(dbPath), { recursive: true });
const isNew = !existsSync(dbPath);

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
  );
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT
  );
  CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#888888'
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
    due_date TEXT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    assignee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS task_tags (
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
  );
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

export function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

if (isNew) {
  transaction(() => {
    db.exec(`
      INSERT INTO users (name, email) VALUES
        ('Anna Kovacs', 'anna@example.com'),
        ('Bence Nagy', 'bence@example.com');
      INSERT INTO projects (name, description) VALUES
        ('Website Redesign', 'New layout and content for the company website'),
        ('Mobile App', 'First release of the mobile client');
      INSERT INTO tags (name, color) VALUES
        ('bug', '#d73a49'),
        ('feature', '#2b7de9'),
        ('urgent', '#e36209');
      INSERT INTO tasks (title, description, status, due_date, project_id, assignee_id) VALUES
        ('Create wireframes', 'Home, about and contact pages', 'DONE', '2026-12-01', 1, 1),
        ('Implement header', 'Responsive navigation bar', 'IN_PROGRESS', '2026-12-15', 1, 2),
        ('Fix login crash', 'App crashes when password is empty', 'TODO', '2026-12-10', 2, 2);
      INSERT INTO task_tags (task_id, tag_id) VALUES (2, 2), (3, 1), (3, 3);
      INSERT INTO comments (task_id, author_id, body) VALUES
        (2, 1, 'Please use the new logo.'),
        (3, 2, 'Reproduced on Android 15.');
    `);
  });
}
