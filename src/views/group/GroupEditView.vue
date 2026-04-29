<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FormInput, BaseButton, ImageUploader } from '@/components/form'
import { showConfirm } from '@/utils/confirm'
import { toast } from '@/utils/toast'
import { useBackGuard } from '@/store/backStore'
import { getGroupDetail, editGroup } from '@/api/groupAPI'
import ContentLoading from '@/components/loading/ContentLoading.vue'
import type { CommonError } from '@/types/apiType'

interface FormData {
  name: string
  description: string
  avatarUrl: string
}

interface FormErrors {
  name: string
  description: string
}

const NAME_MAX_LENGTH = 20
const DESCRIPTION_MAX_LENGTH = 500

const route = useRoute()
const router = useRouter()

const groupId = computed(() => Number(route.params.id))

const uploaderRef = ref<InstanceType<typeof ImageUploader> | null>(null)

const originalData = ref<FormData>({
  name: '',
  description: '',
  avatarUrl: '',
})

const formData = reactive<FormData>({
  name: '',
  description: '',
  avatarUrl: '',
})

const errors = reactive<FormErrors>({
  name: '',
  description: '',
})

const isSubmitting = ref(false)
const isLoading = ref(false)
const isNameTouched = ref(false)
const isDescriptionTouched = ref(false)

const descriptionLength = computed(() => formData.description.length)

const hasChanges = computed(() => {
  return (
    formData.name !== originalData.value.name ||
    formData.description !== originalData.value.description ||
    formData.avatarUrl !== originalData.value.avatarUrl
  )
})

const validateName = (): boolean => {
  if (!formData.name.trim()) {
    errors.name = '请输入群组名称'
    return false
  }
  if (formData.name.length > NAME_MAX_LENGTH) {
    errors.name = `群组名称不能超过${NAME_MAX_LENGTH}个字符`
    return false
  }
  errors.name = ''
  return true
}

const validateDescription = (): boolean => {
  if (formData.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `群组描述不能超过${DESCRIPTION_MAX_LENGTH}个字符`
    return false
  }
  errors.description = ''
  return true
}

const validateForm = (): boolean => {
  const isNameValid = validateName()
  const isDescriptionValid = validateDescription()
  return isNameValid && isDescriptionValid
}

const handleNameBlur = () => {
  isNameTouched.value = true
  validateName()
}

const handleDescriptionBlur = () => {
  isDescriptionTouched.value = true
  validateDescription()
}

watch(
  () => formData.name,
  () => {
    if (isNameTouched.value) {
      validateName()
    }
  },
)

watch(
  () => formData.description,
  () => {
    if (isDescriptionTouched.value) {
      validateDescription()
    }
  },
)

const loadGroupData = async () => {
  isLoading.value = true
  try {
    const data = await getGroupDetail(groupId.value)
    const mockData = {
      name: data.name,
      description: data.description || '',
      avatarUrl: data.avatarUrl || '',
    }
    originalData.value = { ...mockData }
    Object.assign(formData, mockData)
  } catch (error) {
    const err = error as CommonError
    toast.error(err.message || '获取小圈信息失败')
    router.back()
  } finally {
    isLoading.value = false
  }
}

const handleSave = async () => {
  isNameTouched.value = true
  isDescriptionTouched.value = true

  if (!validateForm()) {
    toast.error('请检查表单输入')
    return
  }

  if (isSubmitting.value) return

  const confirmed = await showConfirm({
    message: '确定要保存修改吗？',
  })

  if (!confirmed) return

  isSubmitting.value = true

  try {
    const submitData = {
      id: groupId.value,
      name: formData.name.trim(),
      avatarUrl: formData.avatarUrl.trim() || undefined,
      description: formData.description.trim() || undefined,
    }

    await editGroup(submitData)

    originalData.value = { ...formData }

    toast.success('提交成功！')

    router.back()
  } catch (error) {
    const err = error as CommonError
    toast.error(err.message || '提交失败，请重试')
  } finally {
    isSubmitting.value = false
  }
}

const handleCancel = async () => {
  if (hasChanges.value) {
    const confirmed = await showConfirm({
      message: '当前有未保存的更改，确定要取消吗？',
    })

    if (!confirmed) return
  }

  router.back()
}

const handleReset = () => {
  Object.assign(formData, originalData.value)
  errors.name = ''
  errors.description = ''
  isNameTouched.value = false
  isDescriptionTouched.value = false
  uploaderRef.value?.reset()
  toast.info('表单已重置')
}

const setBack = useBackGuard().setBeforeBack

onMounted(() => {
  loadGroupData()

  setBack(async () => {
    if (hasChanges.value) {
      return await showConfirm({
        message: '当前有未保存的更改，退出后将丢失',
      })
    }
    return true
  })
})

onUnmounted(() => {
  setBack(null)
})
</script>

<template>
  <div class="group-edit">
    <ContentLoading :show="isLoading" />
    <div class="group-edit__container" v-if="!isLoading">
      <header class="group-edit__header">
        <h1 class="group-edit__title">编辑小圈</h1>
        <p class="group-edit__subtitle">修改小圈信息</p>
      </header>

      <form class="group-edit__form" @submit.prevent="handleSave">
        <div class="group-edit__section">
          <h2 class="group-edit__section-title">基本信息</h2>

          <div class="group-edit__field">
            <div class="group-edit__label-wrapper">
              <label class="group-edit__label">群组名称</label>
              <span class="group-edit__required">*</span>
            </div>
            <FormInput v-model="formData.name" placeholder="请输入群组名称" :error="errors.name" :disabled="isSubmitting"
              @blur="handleNameBlur" />
            <div class="group-edit__field-hint">
              <span class="group-edit__char-count">
                {{ formData.name.length }}/{{ NAME_MAX_LENGTH }}
              </span>
            </div>
          </div>

          <div class="group-edit__field">
            <label class="group-edit__label">群组描述</label>
            <div class="group-edit__textarea-wrapper">
              <textarea v-model="formData.description" class="group-edit__textarea"
                :class="{ 'group-edit__textarea--error': errors.description }" placeholder="请输入群组描述（选填）"
                :disabled="isSubmitting" rows="4" @blur="handleDescriptionBlur"></textarea>
              <div class="group-edit__textarea-footer">
                <span class="group-edit__char-count"
                  :class="{ 'group-edit__char-count--warning': descriptionLength > DESCRIPTION_MAX_LENGTH * 0.9 }">
                  {{ descriptionLength }}/{{ DESCRIPTION_MAX_LENGTH }}
                </span>
              </div>
            </div>
            <span v-if="errors.description" class="group-edit__error">{{ errors.description }}</span>
          </div>
        </div>

        <div class="group-edit__section">
          <h2 class="group-edit__section-title">群组头像</h2>

          <div class="group-edit__uploader">
            <ImageUploader ref="uploaderRef" v-model="formData.avatarUrl" />
            <div class="group-edit__uploader-hint">
              <p>支持 JPG、PNG 格式</p>
              <p>文件大小不超过 2MB</p>
              <p>上传后可更换</p>
            </div>
          </div>
        </div>

        <div class="group-edit__actions">
          <BaseButton type="submit" variant="primary" size="large" :loading="isSubmitting" :disabled="isSubmitting"
            class="group-edit__submit">
            {{ isSubmitting ? '提交中...' : '提交修改' }}
          </BaseButton>

          <BaseButton type="button" variant="secondary" size="large" :disabled="isSubmitting" class="group-edit__cancel"
            @click="handleCancel">
            取消
          </BaseButton>

          <BaseButton type="button" variant="danger" size="large" :disabled="isSubmitting" class="group-edit__reset"
            @click="handleReset">
            重置
          </BaseButton>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.group-edit {
  min-height: 100vh;
  padding: 16px;
  background: var(--semantic-bg-page);
}

.group-edit__container {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 16px;
}

.group-edit__header {
  text-align: center;
  margin-bottom: 32px;
}

.group-edit__title {
  font-size: 28px;
  font-weight: 700;
  color: var(--semantic-text-primary);
  margin: 0 0 8px 0;
}

.group-edit__subtitle {
  font-size: 14px;
  color: var(--semantic-text-tertiary);
  margin: 0;
}

.group-edit__form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.group-edit__section {
  background: var(--semantic-bg-card);
  border-radius: var(--card-radius);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

.group-edit__section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--semantic-text-primary);
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--semantic-border-soft);
}

.group-edit__field {
  margin-bottom: 16px;
}

.group-edit__field:last-child {
  margin-bottom: 0;
}

.group-edit__label-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}

.group-edit__label {
  font-size: 14px;
  font-weight: 500;
  color: var(--semantic-text-primary);
}

.group-edit__required {
  color: var(--semantic-danger);
  font-size: 14px;
  font-weight: 500;
}

.group-edit__field-hint {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.group-edit__char-count {
  font-size: 12px;
  color: var(--semantic-text-tertiary);
}

.group-edit__char-count--warning {
  color: var(--semantic-warn);
}

.group-edit__textarea-wrapper {
  position: relative;
}

.group-edit__textarea {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  font-family: inherit;
  color: var(--semantic-text-primary);
  background: var(--input-bg);
  border: 1px solid var(--input-border);
  border-radius: 8px;
  outline: none;
  resize: vertical;
  min-height: 100px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  box-sizing: border-box;
}

.group-edit__textarea::placeholder {
  color: var(--semantic-text-placeholder);
}

.group-edit__textarea:focus {
  border-color: var(--input-focus-border);
  box-shadow: var(--shadow-input-focus);
}

.group-edit__textarea--error {
  border-color: var(--semantic-danger);
}

.group-edit__textarea--error:focus {
  box-shadow: var(--shadow-input-error);
}

.group-edit__textarea:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.group-edit__textarea-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.group-edit__error {
  display: block;
  font-size: 12px;
  color: var(--semantic-danger);
  margin-top: 4px;
}

.group-edit__uploader {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.group-edit__uploader-hint {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.group-edit__uploader-hint p {
  font-size: 12px;
  color: var(--semantic-text-tertiary);
  margin: 0;
}

.group-edit__info {
  background: var(--semantic-bg-card);
  border-radius: var(--card-radius);
  padding: 16px 20px;
  box-shadow: var(--shadow-sm);
}

.group-edit__info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.group-edit__info-label {
  font-size: 14px;
  color: var(--semantic-text-secondary);
}

.group-edit__info-value {
  font-size: 14px;
  color: var(--semantic-text-primary);
  font-weight: 500;
}

.group-edit__actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 8px;
}

.group-edit__submit {
  width: 100%;
}

.group-edit__cancel {
  width: 100%;
}

.group-edit__reset {
  width: 100%;
}

@media (min-width: 480px) {
  .group-edit {
    padding: 24px;
  }

  .group-edit__container {
    padding: 32px 24px;
  }

  .group-edit__title {
    font-size: 32px;
  }

  .group-edit__section {
    padding: 24px;
  }
}

@media (min-width: 768px) {
  .group-edit__actions {
    flex-direction: row;
    gap: 16px;
  }

  .group-edit__submit,
  .group-edit__cancel,
  .group-edit__reset {
    flex: 1;
  }
}
</style>
