import { getGroupDetail } from '@/api/groupAPI'
import type { GroupDetail } from '@/types/groupType'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useGroupStore = defineStore('group', () => {
  const currentGroup = ref<GroupDetail | null>(null)
  const loading = ref(false)
  async function fetchGroupDetail(groupId: number) {
    if (currentGroup.value?.id === groupId) {
      return
    }

    loading.value = true
    try {
      const data = await getGroupDetail(groupId)
      currentGroup.value = data
    } finally {
      loading.value = false
    }
  }

  return {
    currentGroup,
    loading,
    fetchGroupDetail,
  }
})
