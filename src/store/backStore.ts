import { readonly, ref } from 'vue'

const beforeBackFn = ref<(() => Promise<boolean> | boolean) | null>(null)

export function useBackGuard() {
  /**
   * 设置在返回前执行的函数
   * @param fn 在返回前执行的函数，返回值为 true 则继续返回，否则阻止返回
   */
  function setBeforeBack(fn: (() => Promise<boolean> | boolean) | null) {
    beforeBackFn.value = fn
  }

  async function executeBack(): Promise<boolean> {
    if (beforeBackFn.value) {
      return await beforeBackFn.value()
    }
    return true // 默认继续返回
  }
  return {
    beforeBackFn: readonly(beforeBackFn),
    setBeforeBack,
    executeBack,
  }
}
