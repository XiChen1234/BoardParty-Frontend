<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'
import { useUserStore } from '@/store/userStore'
import { useBackGuard } from '@/store/backStore'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isTabPage = computed(() => {
  const tabRoutes = ['list', 'rank', 'group', 'profile']
  return tabRoutes.includes(route.name as string)
})

const defaultTitle = '桌游小圈'

/**
 * 导航栏标题
 */
const pageTitle = computed(() => {
  if (!isTabPage.value) {
    // 不是标签页，返回路由标题或默认标题
    return route.meta.title as string || defaultTitle
  }
  // 标签页，根据用户是否登录，返回不同的标题
  if (userStore.userInfo?.nickname) {
    return `${userStore.userInfo.nickname}的桌游小圈`
  }
  return defaultTitle
})

/**
 * 是否显示返回按钮
 */
const showBack = computed(() => !isTabPage.value)

// 拦截返回方法
const back = useBackGuard().executeBack

function resolveBackPath(backPath: string): string {
  const params = route.params as Record<string, string | number>
  return backPath.replace(/:(\w+)/g, (_, key) => {
    return params[key]?.toString() || `:${key}`
  })
}

/**
 * 返回上一页
 */
const goBack = async () => {
  const canBack = await back()
  if (!canBack) return

  const backPath = route.meta.backPath as string | undefined

  if (backPath) {
    const targetPath = resolveBackPath(backPath)
    try {
      await router.push(targetPath)
    } catch {
      router.push('/')
    }
    return
  }

  router.back()
}
</script>

<template>
  <div class="nav-bar">
    <div class="nav-back" v-if="showBack" @click="goBack">
      <i class="iconfont icon-back"></i>
    </div>
    <!-- 中间标题 -->
    <h1 class="nav-title">{{ pageTitle }}</h1>
  </div>
</template>

<style scoped>
.nav-bar {
  height: 60px;
  background-color: var(--semantic-bg-card);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  box-shadow: var(--shadow-sm);
  z-index: 100;
  padding-top: env(safe-area-inset-top);
  position: relative;
}

.nav-back {
  position: absolute;
  left: 16px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.nav-back .iconfont {
  font-size: 18px;
  color: var(--semantic-text-primary);
}

.nav-title {
  font-size: 18px;
  font-weight: 500;
  color: var(--semantic-text-primary);
}
</style>
