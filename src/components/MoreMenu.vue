<script setup lang="ts">
/**
 * MoreMenu 下拉菜单组件
 *
 * @description
 * 提供一个带有多选项的下拉菜单，支持危险操作样式
 * 组件通过 props 接收数据和回调函数，完全由父组件控制行为
 *
 * @example
 * ```vue
 * <MoreMenu v-model="menuOpen" :options="menuOptions" :disabled="false" />
 * ```
 */

import { onMounted, onUnmounted } from 'vue'

export interface MenuOption {
  id?: number
  icon: string
  label: string
  danger?: boolean
  action: () => void
}

const props = withDefaults(
  defineProps<{
    options: MenuOption[]
    disabled?: boolean
  }>(),
  {
    disabled: false,
  }
)

const model = defineModel<boolean>({ default: false })

function toggle() {
  if (props.disabled) return
  model.value = !model.value
}

function close() {
  model.value = false
}

async function handleSelect(option: MenuOption) {
  try {
    await option.action()
  } finally {
    close()
  }
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('.more-menu')) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="more-menu" @click.stop>
    <div class="more-btn" :class="{ disabled }" @click="toggle">
      <i class="iconfont icon-more"></i>
    </div>
    <Transition name="fade">
      <div v-if="model" class="dropdown-menu" @click.stop>
        <div v-for="option in options" :key="option.id ?? option.label"
          :class="['menu-item', { danger: option.danger }]" @click="handleSelect(option)">
          <i :class="['iconfont', option.icon]"></i>
          <span class="menu-label">{{ option.label }}</span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.more-menu {
  position: relative;
  display: inline-flex;
}

.more-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.more-btn.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.more-btn .iconfont {
  font-size: 20px;
  color: var(--semantic-text-secondary);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0;
  background-color: var(--semantic-bg-card);
  border: 1px solid var(--semantic-border);
  border-radius: var(--card-radius);
  box-shadow: var(--shadow-md-light);
  overflow: hidden;
  z-index: 100;
  min-width: 160px;
}

.dropdown-menu .menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.dropdown-menu .menu-item:hover {
  background-color: var(--semantic-bg-hover);
}

.dropdown-menu .menu-item:active {
  background-color: var(--semantic-bg-soft);
}

.dropdown-menu .iconfont {
  font-size: 16px;
  color: var(--semantic-text-secondary);
}

.dropdown-menu .menu-label {
  font-size: 14px;
  color: var(--semantic-text-primary);
}

.dropdown-menu .menu-item.danger .iconfont,
.dropdown-menu .menu-item.danger .menu-label {
  color: var(--semantic-danger);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
