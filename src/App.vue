<script setup lang="ts">
import { onMounted } from 'vue';
import { useUserStore } from './store/userStore';
import ConfirmDialog from './components/Toast/ConfirmDialog.vue';

const userStore = useUserStore()

onMounted(() => {
  if (userStore.token && !userStore.userInfo) {
    userStore.fetchUserInfoAction()
  }
})
</script>

<template>
  <router-view />
  <ConfirmDialog />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--semantic-text-secondary);
}
</style>
