<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, STATUSES, taskPayload } from '../api.js';

const props = defineProps({ id: Number });
const router = useRouter();
const isNew = computed(() => !props.id);

const form = ref({
  title: '',
  description: '',
  status: 'TODO',
  due_date: '',
  project_id: '',
  assignee_id: '',
  tag_ids: [],
});
const task = ref(null);
const projects = ref([]);
const users = ref([]);
const tags = ref([]);
const comments = ref([]);
const error = ref('');
const saved = ref(false);

const commentForm = ref({ body: '', author_id: '' });
const editingComment = ref(null);
const commentError = ref('');

function fillForm(t) {
  task.value = t;
  form.value = {
    title: t.title,
    description: t.description ?? '',
    status: t.status,
    due_date: t.due_date ?? '',
    project_id: t.project_id,
    assignee_id: t.assignee_id ?? '',
    tag_ids: t.tags.map((tag) => tag.id),
  };
}

async function save() {
  saved.value = false;
  try {
    const payload = taskPayload(form.value);
    if (isNew.value) {
      const created = await api.post('/tasks', payload);
      router.replace(`/tasks/${created.id}`);
    } else {
      fillForm(await api.put(`/tasks/${props.id}`, payload));
      error.value = '';
      saved.value = true;
    }
  } catch (e) {
    error.value = e.message;
  }
}

async function remove() {
  if (!confirm(`Delete task "${task.value.title}" and its comments?`)) return;
  try {
    await api.delete(`/tasks/${props.id}`);
    router.push('/tasks');
  } catch (e) {
    error.value = e.message;
  }
}

async function loadComments() {
  comments.value = await api.get(`/tasks/${props.id}/comments`);
}

async function saveComment() {
  try {
    if (editingComment.value) {
      await api.put(`/comments/${editingComment.value}`, commentForm.value);
    } else {
      await api.post(`/tasks/${props.id}/comments`, commentForm.value);
    }
    cancelComment();
    await loadComments();
  } catch (e) {
    commentError.value = e.message;
  }
}

function editComment(comment) {
  editingComment.value = comment.id;
  commentForm.value = { body: comment.body, author_id: comment.author_id ?? '' };
  commentError.value = '';
}

function cancelComment() {
  editingComment.value = null;
  commentForm.value = { body: '', author_id: commentForm.value.author_id };
  commentError.value = '';
}

async function removeComment(comment) {
  if (!confirm('Delete this comment?')) return;
  try {
    await api.delete(`/comments/${comment.id}`);
    if (editingComment.value === comment.id) cancelComment();
    await loadComments();
  } catch (e) {
    commentError.value = e.message;
  }
}

onMounted(async () => {
  try {
    [projects.value, users.value, tags.value] = await Promise.all([
      api.get('/projects'),
      api.get('/users'),
      api.get('/tags'),
    ]);
    if (isNew.value) {
      if (projects.value.length === 1) form.value.project_id = projects.value[0].id;
    } else {
      fillForm(await api.get(`/tasks/${props.id}`));
      await loadComments();
    }
  } catch (e) {
    error.value = e.message;
  }
});
</script>

<template>
  <div class="page-head">
    <h1>{{ isNew ? 'New task' : task?.title ?? 'Task' }}</h1>
    <RouterLink to="/tasks" class="button">Back to tasks</RouterLink>
  </div>

  <form v-if="isNew || task" class="card" @submit.prevent="save">
    <label>
      Title
      <input v-model="form.title" required maxlength="200" />
    </label>
    <label>
      Description
      <textarea v-model="form.description" rows="4" />
    </label>
    <div class="grid">
      <label>
        Project
        <select v-model="form.project_id" required>
          <option value="" disabled>Select a project</option>
          <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </label>
      <label>
        Assignee
        <select v-model="form.assignee_id">
          <option value="">Unassigned</option>
          <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
        </select>
      </label>
      <label>
        Status
        <select v-model="form.status">
          <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </label>
      <label>
        Due date
        <input v-model="form.due_date" type="date" />
      </label>
    </div>
    <fieldset v-if="tags.length">
      <legend>Tags</legend>
      <label v-for="tag in tags" :key="tag.id" class="checkbox">
        <input v-model="form.tag_ids" type="checkbox" :value="tag.id" />
        <span class="tag" :style="{ background: tag.color }">{{ tag.name }}</span>
      </label>
    </fieldset>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="saved" class="success">Changes saved.</p>
    <div class="actions">
      <button type="submit" class="primary">{{ isNew ? 'Create task' : 'Save changes' }}</button>
      <button v-if="!isNew" type="button" class="danger" @click="remove">Delete task</button>
    </div>
    <p v-if="task" class="muted small">Created {{ task.created_at }} · Updated {{ task.updated_at }}</p>
  </form>
  <p v-else-if="error" class="error">{{ error }}</p>

  <section v-if="task" class="card">
    <h2>Comments</h2>
    <ul class="comments">
      <li v-for="comment in comments" :key="comment.id" :class="{ selected: comment.id === editingComment }">
        <div class="comment-head">
          <strong>{{ comment.author_name ?? 'Anonymous' }}</strong>
          <span class="muted small">{{ comment.created_at }}</span>
          <span class="row-actions">
            <button @click="editComment(comment)">Edit</button>
            <button class="danger" @click="removeComment(comment)">Delete</button>
          </span>
        </div>
        <p>{{ comment.body }}</p>
      </li>
      <li v-if="comments.length === 0" class="muted">No comments yet.</li>
    </ul>

    <form @submit.prevent="saveComment">
      <label>
        {{ editingComment ? 'Edit comment' : 'New comment' }}
        <textarea v-model="commentForm.body" rows="3" required />
      </label>
      <label>
        Author
        <select v-model="commentForm.author_id">
          <option value="">Anonymous</option>
          <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
        </select>
      </label>
      <p v-if="commentError" class="error">{{ commentError }}</p>
      <div class="actions">
        <button type="submit" class="primary">{{ editingComment ? 'Save comment' : 'Add comment' }}</button>
        <button v-if="editingComment" type="button" @click="cancelComment">Cancel</button>
      </div>
    </form>
  </section>
</template>
