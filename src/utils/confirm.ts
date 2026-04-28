import { reactive, readonly } from 'vue'

interface ConfirmOptions {
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void
}

interface ConfirmState {
  visible: boolean
  message: string
  confirmText: string
  cancelText: string
  onConfirm: (() => void | Promise<void>) | null
  onCancel: (() => void) | null
  resolve: ((value: boolean) => void) | null
}

const state = reactive<ConfirmState>({
  visible: false,
  message: '',
  confirmText: '确认',
  cancelText: '取消',
  onConfirm: null,
  onCancel: null,
  resolve: null,
})

function showConfirm(options: ConfirmOptions): Promise<boolean> {
  state.message = options.message || '确认操作吗？'
  state.confirmText = options.confirmText || '确认'
  state.cancelText = options.cancelText || '取消'
  state.onConfirm = options.onConfirm || null
  state.onCancel = options.onCancel || null
  state.visible = true

  return new Promise<boolean>((resolve) => {
    state.resolve = resolve
  })
}

function hideConfirm() {
  state.visible = false
}

function handleConfirm() {
  if (state.resolve) {
    state.resolve(true)
  }
  if (state.onConfirm) {
    state.onConfirm()
  }
  hideConfirm()
}

function handleCancel() {
  if (state.resolve) {
    state.resolve(false)
  }
  if (state.onCancel) {
    state.onCancel()
  }
  hideConfirm()
}

function handleOverlayClick() {
  hideConfirm()
}

export function useConfirmDialog() {
  return {
    state: readonly(state),
    handleConfirm,
    handleCancel,
    handleOverlayClick,
  }
}

export { showConfirm }
