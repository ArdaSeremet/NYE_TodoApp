<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { api, STATUSES, taskPayload } from '../api.js';
import TagBadge from '../components/TagBadge.vue';

const tasks = ref([]);
const projects = ref([]);
const users = ref([]);
const tags = ref([]);
const error = ref('');
const filters = reactive({ q: '', status: '', project_id: '', assignee_id: '', tag_id: '' });

async function loadTasks() {
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== ''));
  try {
    tasks.value = await api.get(`/tasks?${query}`);
    error.value = '';
  } catch (e) {
    error.value = e.message;
  }
}

async function changeStatus(task, status) {
  try {
    await api.put(`/tasks/${task.id}`, { ...taskPayload(task), status });
    await loadTasks();
  } catch (e) {
    error.value = e.message;
  }
}

async function remove(task) {
  if (!confirm(`Delete task "${task.title}" and its comments?`)) return;
  try {
    await api.delete(`/tasks/${task.id}`);
    await loadTasks();
  } catch (e) {
    error.value = e.message;
  }
}

function clearFilters() {
  Object.assign(filters, { q: '', status: '', project_id: '', assignee_id: '', tag_id: '' });
}

function isOverdue(task) {
  return task.status !== 'DONE' && task.due_date && task.due_date < new Date().toISOString().slice(0, 10);
}

watch(filters, loadTasks);

onMounted(async () => {
  try {
    [projects.value, users.value, tags.value] = await Promise.all([
      api.get('/projects'),
      api.get('/users'),
      api.get('/tags'),
    ]);
  } catch (e) {
    error.value = e.message;
  }
  await loadTasks();
});
</script>

<template>
  <div class="page-head">
    <h1>Tasks</h1>
    <RouterLink to="/tasks/new" class="button primary">New task</RouterLink>
  </div>

  <div class="filters">
    <input v-model.lazy="filters.q" type="search" placeholder="Search title or description" />
    <select v-model="filters.status">
      <option value="">All statuses</option>
      <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
    </select>
    <select v-model="filters.project_id">
      <option value="">All projects</option>
      <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
    </select>
    <select v-model="filters.assignee_id">
      <option value="">All assignees</option>
      <option value="none">Unassigned</option>
      <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
    </select>
    <select v-model="filters.tag_id">
      <option value="">All tags</option>
      <option v-for="t in tags" :key="t.id" :value="t.id">{{ t.name }}</option>
    </select>
    <button @click="clearFilters">Clear</button>
  </div>

  <p v-if="error" class="error">{{ error }}</p>
  <p v-if="projects.length === 0" class="muted">
    Create a <RouterLink to="/projects">project</RouterLink> first, every task belongs to one.
  </p>

  <table>
    <thead>
      <tr>
        <th>Title</th>
        <th>Project</th>
        <th>Assignee</th>
        <th>Due</th>
        <th>Tags</th>
        <th>Status</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="task in tasks" :key="task.id" :class="{ done: task.status === 'DONE' }">
        <td><RouterLink :to="`/tasks/${task.id}`">{{ task.title }}</RouterLink></td>
        <td>{{ task.project_name }}</td>
        <td>{{ task.assignee_name ?? '—' }}</td>
        <td :class="{ overdue: isOverdue(task) }">{{ task.due_date ?? '—' }}</td>
        <td><TagBadge v-for="tag in task.tags" :key="tag.id" :tag="tag" /></td>
        <td>
          <select :value="task.status" :class="`status status-${task.status}`" @change="changeStatus(task, $event.target.value)">
            <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </td>
        <td class="row-actions">
          <RouterLink :to="`/tasks/${task.id}`" class="button">Open</RouterLink>
          <button class="danger" @click="remove(task)">Delete</button>
        </td>
      </tr>
      <tr v-if="tasks.length === 0">
        <td colspan="7" class="muted">No tasks found.</td>
      </tr>
    </tbody>
  </table>
</template>
