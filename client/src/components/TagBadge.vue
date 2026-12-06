<script setup>
defineProps({ tag: { type: Object, required: true } });
</script>

<template>
  <span class="tag" :style="{ background: tag.color }">{{ tag.name }}</span>
</template>
