<script setup lang="ts">
defineProps<{
  show: boolean
  text?: string
}>()
</script>

<template>
  <div v-if="show" class="content-loading">
    <div class="content-loading__spinner"></div>
    <span class="content-loading__text">{{ text || '加载中...' }}</span>
  </div>
</template>

<style scoped>
.content-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  background-color: var(--card-bg);
  padding: 24px 32px;
  border-radius: var(--card-radius);
  box-shadow: var(--shadow-md);
  z-index: 100;
}

.content-loading__spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--semantic-border);
  border-top-color: var(--semantic-primary);
  border-radius: 50%;
  animation: content-spin 0.8s linear infinite;
}

.content-loading__text {
  font-size: 14px;
  color: var(--semantic-text-secondary);
}

@keyframes content-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
