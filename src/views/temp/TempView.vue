<script setup lang="ts">
import { showConfirm } from '@/components/Toast/confirmApi'

async function testConfirmDelete() {
  const confirmed = await showConfirm({
    message: '确定要删除该分组吗？删除后数据将无法恢复！',
    confirmText: '确认删除',
    cancelText: '取消'
  })

  if (confirmed) {
    console.log('用户点击了确认删除')
  }
}

async function testConfirmQuit() {
  const confirmed = await showConfirm({
    message: '当前有未保存的更改，确定要退出吗？',
    confirmText: '确认退出',
    cancelText: '取消'
  })

  if (confirmed) {
    console.log('用户点击了确认退出')
  }
}

async function testConfirmClear() {
  const confirmed = await showConfirm({
    message: '确定要清除所有数据吗？此操作不可逆！',
    confirmText: '确认清除',
    cancelText: '取消'
  })

  if (confirmed) {
    console.log('用户点击了确认清除')
  }
}
</script>

<template>
  <div class="test-container">
    <h2>ConfirmDialog 测试页面</h2>

    <section class="test-section">
      <h3>二、ConfirmDialog 弹窗测试</h3>
      <div class="button-group">
        <button class="test-btn danger" @click="testConfirmDelete">
          测试删除确认
        </button>
        <button class="test-btn warning" @click="testConfirmQuit">
          测试退出确认
        </button>
        <button class="test-btn danger" @click="testConfirmClear">
          测试清除确认
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.test-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

h2 {
  color: var(--semantic-text-primary);
  margin-bottom: 24px;
}

h3 {
  color: var(--semantic-text-secondary);
  margin-bottom: 16px;
  font-size: 16px;
}

.test-section {
  margin-bottom: 32px;
  padding: 20px;
  background: var(--semantic-bg-card);
  border-radius: var(--card-radius);
  box-shadow: var(--shadow-sm);
}

.button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.test-btn {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--button-primary-bg);
  color: var(--button-primary-text);
}

.test-btn:hover:not(:disabled) {
  background: var(--button-primary-hover);
}

.test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.test-btn.danger {
  background: var(--button-danger-bg);
  color: var(--button-danger-text);
}

.test-btn.danger:hover:not(:disabled) {
  background: var(--button-danger-hover);
}

.test-btn.warning {
  background: var(--palette-warn);
  color: var(--semantic-text-inverse);
}

.test-btn.warning:hover:not(:disabled) {
  background: var(--palette-orange-500);
}

.loading {
  margin-top: 16px;
  color: var(--semantic-text-tertiary);
}

.result-card {
  margin-top: 16px;
  padding: 16px;
  background: var(--semantic-bg-soft);
  border-radius: 8px;
  overflow-x: auto;
}

.result-card h4 {
  margin-bottom: 12px;
  color: var(--semantic-text-primary);
  font-size: 14px;
}

.result-card pre {
  font-size: 12px;
  color: var(--semantic-text-secondary);
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
