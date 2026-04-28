<script setup lang="ts">
import { useConfirmDialog } from './confirmApi'

const { state, handleConfirm, handleCancel, handleOverlayClick } = useConfirmDialog()
</script>

<template>
  <Teleport to="body">
    <Transition name="confirm">
      <div v-if="state.visible" class="confirm-overlay" @click="handleOverlayClick">
        <div class="confirm-dialog" @click.stop>
          <div class="confirm-content">
            <p class="confirm-message">{{ state.message }}</p>
          </div>
          <div class="confirm-actions">
            <button class="btn btn-cancel" @click="handleCancel">
              {{ state.cancelText }}
            </button>
            <button class="btn btn-confirm" @click="handleConfirm">
              {{ state.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.confirm-overlay {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: var(--shadow-color-overlay);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 10000;
}

.confirm-dialog {
  width: 100%;
  max-width: 400px;
  background: var(--semantic-bg-card);
  border-radius: var(--card-radius) var(--card-radius) 0 0;
  padding: 24px;
  box-shadow: var(--shadow-overlay);
}

.confirm-content {
  margin-bottom: 24px;
}

.confirm-message {
  font-size: 16px;
  line-height: 1.6;
  color: var(--semantic-text-primary);
  text-align: center;
  margin: 0;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.btn {
  flex: 1;
  height: 44px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel {
  background: var(--button-secondary-bg);
  color: var(--button-secondary-text);
  border: 1px solid var(--button-secondary-border);
}

.btn-cancel:hover {
  background: var(--button-secondary-hover);
}

.btn-confirm {
  background: var(--button-danger-bg);
  color: var(--button-danger-text);
}

.btn-confirm:hover {
  background: var(--button-danger-hover);
}

.confirm-enter-active,
.confirm-leave-active {
  transition: opacity 0.2s ease;
}

.confirm-enter-active .confirm-dialog,
.confirm-leave-active .confirm-dialog {
  transition: transform 0.3s ease;
}

.confirm-enter-from,
.confirm-leave-to {
  opacity: 0;
}

.confirm-enter-from .confirm-dialog,
.confirm-leave-to .confirm-dialog {
  transform: translateY(100%);
}

@media (min-width: 376px) {
  .confirm-dialog {
    margin-bottom: 24px;
    border-radius: var(--card-radius);
  }
}
</style>
