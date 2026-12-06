<script setup>
import { onMounted, ref } from 'vue';
import { api } from '../api.js';

const props = defineProps({
  endpoint: String,
  title: String,
  singular: String,
  fields: Array,
  deleteWarning: String,
});

const items = ref([]);
const editingId = ref(null);
const form = ref(emptyForm());
const error = ref('');

function emptyForm() {
  return Object.fromEntries(props.fields.map((f) => [f.key, f.default ?? '']));
}

async function load() {
  try {
    items.value = await api.get(`/${props.endpoint}`);
  } catch (e) {
    error.value = e.message;
  }
}

function edit(item) {
  editingId.value = item.id;
  form.value = Object.fromEntries(props.fields.map((f) => [f.key, item[f.key] ?? '']));
  error.value = '';
}

function reset() {
  editingId.value = null;
  form.value = emptyForm();
  error.value = '';
}

async function save() {
  try {
    if (editingId.value) {
      await api.put(`/${props.endpoint}/${editingId.value}`, form.value);
    } else {
      await api.post(`/${props.endpoint}`, form.value);
    }
    reset();
    await load();
  } catch (e) {
    error.value = e.message;
  }
}

async function remove(item) {
  if (!confirm(`Delete ${props.singular} "${item.name}"? ${props.deleteWarning}`)) return;
  try {
    await api.delete(`/${props.endpoint}/${item.id}`);
    if (editingId.value === item.id) reset();
    await load();
  } catch (e) {
    error.value = e.message;
  }
}

onMounted(load);
</script>

<template>
  <h1>{{ title }}</h1>

  <form class="card" @submit.prevent="save">
    <h2>{{ editingId ? `Edit ${singular}` : `New ${singular}` }}</h2>
    <label v-for="field in fields" :key="field.key">
      {{ field.label }}
      <textarea v-if="field.type === 'textarea'" v-model="form[field.key]" rows="3" />
      <input v-else v-model="form[field.key]" :type="field.type ?? 'text'" :required="field.required" />
    </label>
    <p v-if="error" class="error">{{ error }}</p>
    <div class="actions">
      <button type="submit" class="primary">{{ editingId ? 'Save changes' : `Add ${singular}` }}</button>
      <button v-if="editingId" type="button" @click="reset">Cancel</button>
    </div>
  </form>

  <table>
    <thead>
      <tr>
        <th v-for="field in fields" :key="field.key">{{ field.label }}</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="item in items" :key="item.id" :class="{ selected: item.id === editingId }">
        <td v-for="field in fields" :key="field.key">
          <span v-if="field.type === 'color'" class="tag" :style="{ background: item.color }">{{ item.color }}</span>
          <template v-else>{{ item[field.key] }}</template>
        </td>
        <td class="row-actions">
          <button @click="edit(item)">Edit</button>
          <button class="danger" @click="remove(item)">Delete</button>
        </td>
      </tr>
      <tr v-if="items.length === 0">
        <td :colspan="fields.length + 1" class="muted">No {{ title.toLowerCase() }} yet.</td>
      </tr>
    </tbody>
  </table>
</template>
