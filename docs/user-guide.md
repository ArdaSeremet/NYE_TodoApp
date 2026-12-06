# Task Manager – User Guide {#mainpage}

[TOC]

## Purpose of the application

Task Manager is a small web application for organising team work. Work is split into
**projects**, each project contains **tasks**, and every task can be assigned to a
**user**, labelled with **tags**, and discussed in **comments**.

Each task has one of three statuses:

| Status      | Meaning                          |
|-------------|----------------------------------|
| To do       | The work has not started yet.    |
| In progress | Someone is working on the task.  |
| Done        | The task is finished.            |

## Starting the application

Requirements: Node.js 22.13 or newer.

From the project folder run:

```
npm install
npm run build
npm start
```

Then open <http://localhost:3000> in a browser. On the first start a database
(`server/data/tasks.db`) is created with a few example records, so the application
can be tried out immediately. Delete this file to start over with fresh sample data.

## The user interface

The dark bar at the top of every page contains the main menu:

| Menu item | What you find there                                          |
|-----------|--------------------------------------------------------------|
| Tasks     | List of all tasks with filters. This is the start page.      |
| Projects  | Create, edit and delete projects.                            |
| Users     | Create, edit and delete users (people who work on tasks).    |
| Tags      | Create, edit and delete coloured labels for tasks.           |

Error messages (for example a missing required field) are shown in red under the form.
Every delete action asks for confirmation first.

## Main functions

- Managing projects, users and tags (create, list, edit, delete).
- Managing tasks: title, description, project, assignee, status, due date and tags.
- Changing a task's status directly from the task list.
- Searching and filtering tasks by text, status, project, assignee and tag.
- Highlighting overdue tasks (due date in the past and not done) in red.
- Writing, editing and deleting comments on a task.

## Steps for using the application

A typical first session looks like this:

1. **Create users.** Open *Users*, fill in *Name* and *Email*, press *Add user*.
2. **Create a project.** Open *Projects*, enter a *Name* (and optionally a *Description*),
   press *Add project*. Every task must belong to a project, so this step is required.
3. **Create tags (optional).** Open *Tags*, enter a *Name*, pick a *Color*, press *Add tag*.
4. **Create a task.** Open *Tasks*, press *New task*, fill in the form and press
   *Create task*. The task page opens.
5. **Work on the task.** On the task list, change the status in the *Status* column
   from *To do* to *In progress*, and later to *Done*. Finished tasks are shown crossed out.
6. **Discuss the task.** Open the task and add comments at the bottom of the page.
7. **Find tasks.** Use the search box and the filter dropdowns above the task list.
   *Clear* resets all filters.

## Using the CRUD operations

CRUD stands for **C**reate, **R**ead, **U**pdate and **D**elete – the four basic
operations on data. The tables below show how to perform each one.

### Tasks

| Operation | How to do it |
|-----------|--------------|
| Create    | *Tasks* → *New task* → fill in *Title* and *Project* (required) and any other field → *Create task*. |
| Read      | *Tasks* shows all tasks. Click a task title or *Open* to see all of its details and comments. |
| Update    | Open the task, change any field, press *Save changes* ("Changes saved." appears). The status can also be changed directly in the list. |
| Delete    | Press *Delete* in the task list, or *Delete task* on the task page, then confirm. The task's comments are deleted too. |

Task fields:

| Field       | Required | Description |
|-------------|----------|-------------|
| Title       | yes      | Short name of the task (max. 200 characters). |
| Description | no       | Longer explanation. |
| Project     | yes      | The project the task belongs to. |
| Assignee    | no       | The user responsible for the task. |
| Status      | yes      | To do, In progress or Done. New tasks start as To do. |
| Due date    | no       | Deadline of the task. |
| Tags        | no       | Tick any number of tags. |

### Projects, users and tags

These three pages work the same way: the form is on top, the list is below it.

| Operation | How to do it |
|-----------|--------------|
| Create    | Fill in the form (titled *New …*) and press *Add …*. |
| Read      | The table under the form lists all records in alphabetical order. |
| Update    | Press *Edit* in a row. The row is highlighted and the form is filled with its data (titled *Edit …*). Change the values and press *Save changes*, or *Cancel* to stop editing. |
| Delete    | Press *Delete* in a row and confirm. |

Rules and side effects:

- Project names, tag names and user email addresses must be unique.
- Deleting a **project** also deletes **all of its tasks**.
- Deleting a **user** keeps their tasks and comments; the tasks become unassigned and the
  comments are shown as written by *Anonymous*.
- Deleting a **tag** removes it from every task that had it.

### Comments

Comments are managed at the bottom of a task's page.

| Operation | How to do it |
|-----------|--------------|
| Create    | Type the text in *New comment*, optionally choose an *Author*, press *Add comment*. |
| Read      | All comments of the task are listed oldest first, with author and time. |
| Update    | Press *Edit* next to a comment, change the text or author, press *Save comment*. |
| Delete    | Press *Delete* next to a comment and confirm. |

## Searching and filtering tasks

Above the task list:

- **Search box** – type a word and press Enter; tasks whose title or description contains it are shown.
- **Status / Project / Assignee / Tag** – show only matching tasks. *Unassigned* in the
  assignee filter shows tasks without an assignee.
- Filters can be combined. *Clear* removes all of them.

Tasks are ordered by status (To do, In progress, Done) and then by due date.
