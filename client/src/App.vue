<template>
  <header>
    <span class="brand">Task Manager</span>
    <nav>
      <RouterLink to="/tasks">Tasks</RouterLink>
      <RouterLink to="/projects">Projects</RouterLink>
      <RouterLink to="/users">Users</RouterLink>
      <RouterLink to="/tags">Tags</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView :key="$route.fullPath" />
  </main>
</template>
