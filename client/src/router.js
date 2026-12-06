import { createRouter, createWebHistory } from 'vue-router';
import TasksView from './views/TasksView.vue';
import TaskView from './views/TaskView.vue';
import ResourceView from './views/ResourceView.vue';

const resources = {
  projects: {
    title: 'Projects',
    singular: 'project',
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    deleteWarning: 'All tasks of this project will be deleted too.',
  },
  users: {
    title: 'Users',
    singular: 'user',
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
    ],
    deleteWarning: 'Tasks assigned to this user will become unassigned.',
  },
  tags: {
    title: 'Tags',
    singular: 'tag',
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'color', label: 'Color', type: 'color', required: true, default: '#2b7de9' },
    ],
    deleteWarning: 'The tag will be removed from all tasks.',
  },
};

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/tasks' },
    { path: '/tasks', component: TasksView },
    { path: '/tasks/new', component: TaskView },
    { path: '/tasks/:id', component: TaskView, props: (route) => ({ id: Number(route.params.id) }) },
    ...Object.entries(resources).map(([endpoint, config]) => ({
      path: `/${endpoint}`,
      component: ResourceView,
      props: { endpoint, ...config },
    })),
    { path: '/:pathMatch(.*)*', redirect: '/tasks' },
  ],
});
