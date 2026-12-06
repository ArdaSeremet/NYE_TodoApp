# Task Manager

A web application for managing projects, tasks, users, tags and comments, with full
CRUD operations on every entity.

- **Backend:** Node.js, Express 5, SQLite (built-in `node:sqlite`)
- **Frontend:** Vue 3, Vue Router, Vite
- **Documentation:** [User guide](docs/user-guide.md) (also buildable as HTML with Doxygen)

## Features

- Projects, users and tags: create, list, edit, delete
- Tasks with title, description, project, assignee, status (`TODO`, `IN_PROGRESS`, `DONE`),
  due date and tags
- Status change directly from the task list, overdue highlighting
- Search and filters by status, project, assignee and tag
- Comments on tasks: add, edit, delete

## Requirements

- Node.js 22.13 or newer
- Doxygen (only for generating the HTML documentation)

## Running

```
npm install
npm run build
npm start
```

Open <http://localhost:3000>. The SQLite database is created at `server/data/tasks.db`
with sample data on the first start. Set `PORT` or `DB_PATH` to change the defaults.

### Development

Run the API and the Vite dev server in two terminals:

```
npm run dev:server
npm run dev:client
```

Open <http://localhost:5173>. Vite forwards `/api` requests to the API on port 3000.

## Documentation

The user documentation is in [docs/user-guide.md](docs/user-guide.md). To generate the
HTML version with Doxygen:

```
npm run docs
```

Then open `docs/html/index.html`.

## Project structure

```
server/
  src/
    index.js           starts the HTTP server
    app.js             Express app, resource configuration, error handling
    db.js              SQLite schema, sample data, transaction helper
    validate.js        request validation
    routes/
      crud.js          generic CRUD router (users, projects, tags)
      tasks.js         tasks with filters and tags
      comments.js      task comments
client/
  src/
    api.js             fetch wrapper
    router.js          routes and project/user/tag page configuration
    views/
      TasksView.vue    task list with filters
      TaskView.vue     create/edit task, comments
      ResourceView.vue projects, users and tags pages
docs/
  user-guide.md        user documentation
  Doxyfile             Doxygen configuration
```

## Data model

| Entity    | Fields |
|-----------|--------|
| User      | id, name, email (unique) |
| Project   | id, name (unique), description |
| Tag       | id, name (unique), color |
| Task      | id, title, description, status, due_date, project_id, assignee_id, created_at, updated_at |
| TaskTag   | task_id, tag_id |
| Comment   | id, task_id, author_id, body, created_at |

Deleting a project deletes its tasks; deleting a task deletes its comments; deleting a
user unassigns their tasks and anonymises their comments; deleting a tag removes it from tasks.

## REST API

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/tasks` | List tasks. Query: `status`, `project_id`, `assignee_id` (id or `none`), `tag_id`, `q` |
| GET    | `/api/tasks/:id` | Get a task |
| POST   | `/api/tasks` | Create a task |
| PUT    | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET    | `/api/tasks/:id/comments` | List comments of a task |
| POST   | `/api/tasks/:id/comments` | Add a comment |
| PUT    | `/api/comments/:id` | Update a comment |
| DELETE | `/api/comments/:id` | Delete a comment |
| GET, POST | `/api/{users,projects,tags}` | List / create |
| GET, PUT, DELETE | `/api/{users,projects,tags}/:id` | Get / update / delete |

Task body example:

```json
{
  "title": "Fix login crash",
  "description": "App crashes when password is empty",
  "status": "TODO",
  "due_date": "2026-12-10",
  "project_id": 2,
  "assignee_id": 1,
  "tag_ids": [1, 3]
}
```

Errors are returned as `{ "error": "message" }` with status 400 (invalid input),
404 (not found) or 409 (duplicate value).
