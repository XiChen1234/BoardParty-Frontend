<script setup lang="ts">
/**
 * 群组创建页面
 * 提供群组名称、描述和头像上传功能
 * 支持表单验证和后端API调用
 */
import { FormInput, BaseButton, ImageUploader } from '@/components/form'
import { createGroup } from '@/api/groupAPI'
import { ResponseCode } from '@/types/responseCode'
import { toast } from '@/utils/toast'
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import type { CommonError } from '@/types/apiType'
import { useBackGuard } from '@/store/backStore'
import { showConfirm } from '@/utils/confirm'

/**
 * 表单数据接口
 */
interface FormData {
  name: string
  description: string
  avatarUrl: string
}

/**
 * 表单验证错误接口
 */
interface FormErrors {
  name: string
  description: string
}

/**
 * 常量定义
 */
const NAME_MAX_LENGTH = 20
const DESCRIPTION_MAX_LENGTH = 500

const router = useRouter()

/**
 * 图片上传组件引用
 */
const uploaderRef = ref<InstanceType<typeof ImageUploader> | null>(null)

/**
 * 表单数据状态
 */
const formData = reactive<FormData>({
  name: '',
  description: '',
  avatarUrl: '',
})

/**
 * 表单验证错误状态
 */
const errors = reactive<FormErrors>({
  name: '',
  description: '',
})

/**
 * 提交状态
 */
const isSubmitting = ref(false)

/**
 * 名称输入状态（用于失去焦点时触发验证）
 */
const isNameTouched = ref(false)

/**
 * 描述输入状态（用于失去焦点时触发验证）
 */
const isDescriptionTouched = ref(false)

/**
 * 计算描述当前长度
 */
const descriptionLength = computed(() => formData.description.length)

/**
 * 验证群组名称 - 简化为基础校验
 */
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

/**
 * 验证群组描述 - 简化为长度限制校验
 */
const validateDescription = (): boolean => {
  if (formData.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `群组描述不能超过${DESCRIPTION_MAX_LENGTH}个字符`
    return false
  }
  errors.description = ''
  return true
}

/**
 * 验证整个表单
 */
const validateForm = (): boolean => {
  const isNameValid = validateName()
  const isDescriptionValid = validateDescription()
  return isNameValid && isDescriptionValid
}

/**
 * 群组名称失去焦点时触发验证
 */
const handleNameBlur = () => {
  isNameTouched.value = true
  validateName()
}

/**
 * 群组描述失去焦点时触发验证
 */
const handleDescriptionBlur = () => {
  isDescriptionTouched.value = true
  validateDescription()
}

/**
 * 实时验证群组名称
 */
watch(
  () => formData.name,
  () => {
    if (isNameTouched.value) {
      validateName()
    }
  },
)

/**
 * 实时验证群组描述
 */
watch(
  () => formData.description,
  () => {
    if (isDescriptionTouched.value) {
      validateDescription()
    }
  },
)

/**
 * 表单提交处理
 */
const handleSubmit = async () => {
  isNameTouched.value = true
  isDescriptionTouched.value = true

  if (!validateForm()) {
    toast.error('请检查表单输入')
    return
  }

  if (isSubmitting.value) return

  isSubmitting.value = true

  try {
    /**
     * 构建请求体：只包含有值的字段
     * - name: 必填，1-20个字符
     * - avatarUrl: 可选，仅当有值时传递
     * - description: 可选，仅当有值时传递
     */
    const submitData: { name: string; avatarUrl?: string; description?: string } = {
      name: formData.name.trim(),
    }

    if (formData.avatarUrl.trim()) {
      submitData.avatarUrl = formData.avatarUrl.trim()
    }

    if (formData.description.trim()) {
      submitData.description = formData.description.trim()
    }

    /**
     * 调用创建小圈API
     * 成功响应: code为0 (ResponseCode.SUCCESS)
     * 返回数据: 新创建的小圈ID (Long类型)
     */
    const groupId: number = await createGroup(submitData)

    console.log('群组创建成功，ID:', groupId)
    toast.success('群组创建成功！')

    /**
     * 成功创建后跳转至小圈列表页面
     */
    router.push('/group')
  } catch (error) {
    const err = error as CommonError

    /**
     * 根据错误码处理不同的错误提示
     * 4002: 小圈名称已存在
     * 其他错误码: 通用错误提示
     */
    if (err.code === ResponseCode.GROUP_ALREADY_EXIST.code) {
      errors.name = '该群组名称已被使用，请更换一个'
      toast.error('创建失败：群组名称已存在')
    } else {
      toast.error(err.message || '创建失败，请重试')
    }
  } finally {
    isSubmitting.value = false
  }
}

/**
 * 表单重置处理
 */
const handleReset = () => {
  formData.name = ''
  formData.description = ''
  errors.name = ''
  errors.description = ''
  uploaderRef.value?.reset()
  toast.info('表单已重置')
}

const setBack = useBackGuard().setBeforeBack
onMounted(() => {
  setBack(async () => {
    // 当用户点击返回按钮时，检查是否有未保存的更改
    if (formData.name.trim() ||
      formData.description.trim() ||
      formData.avatarUrl.trim()
    ) {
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
  <div class="group-create">
    <div class="group-create__container">
      <header class="group-create__header">
        <h1 class="group-create__title">创建小圈</h1>
        <p class="group-create__subtitle">创建一个属于你的专属群组</p>
      </header>

      <form class="group-create__form" @submit.prevent="handleSubmit">
        <div class="group-create__section">
          <h2 class="group-create__section-title">基本信息</h2>

          <div class="group-create__field">
            <div class="group-create__label-wrapper">
              <label class="group-create__label">群组名称</label>
              <span class="group-create__required">*</span>
            </div>
            <FormInput v-model="formData.name" placeholder="请输入群组名称" :error="errors.name" :disabled="isSubmitting"
              @blur="handleNameBlur" />
            <div class="group-create__field-hint">
              <span class="group-create__char-count">
                {{ formData.name.length }}/{{ NAME_MAX_LENGTH }}
              </span>
            </div>
          </div>

          <div class="group-create__field">
            <label class="group-create__label">群组描述</label>
            <div class="group-create__textarea-wrapper">
              <textarea v-model="formData.description" class="group-create__textarea"
                :class="{ 'group-create__textarea--error': errors.description }" placeholder="请输入群组描述（选填）"
                :disabled="isSubmitting" rows="4" @blur="handleDescriptionBlur"></textarea>
              <div class="group-create__textarea-footer">
                <span class="group-create__char-count"
                  :class="{ 'group-create__char-count--warning': descriptionLength > DESCRIPTION_MAX_LENGTH * 0.9 }">
                  {{ descriptionLength }}/{{ DESCRIPTION_MAX_LENGTH }}
                </span>
              </div>
            </div>
            <span v-if="errors.description" class="group-create__error">{{ errors.description }}</span>
          </div>
        </div>

        <div class="group-create__section">
          <h2 class="group-create__section-title">群组头像</h2>

          <div class="group-create__uploader">
            <ImageUploader ref="uploaderRef" v-model="formData.avatarUrl" />
            <div class="group-create__uploader-hint">
              <p>支持 JPG、PNG 格式</p>
              <p>文件大小不超过 2MB</p>
              <p>上传后可更换</p>
            </div>
          </div>
        </div>

        <div class="group-create__actions">
          <BaseButton type="submit" variant="primary" size="large" :loading="isSubmitting" :disabled="isSubmitting"
            class="group-create__submit">
            {{ isSubmitting ? '创建中...' : '创建群组' }}
          </BaseButton>

          <BaseButton type="button" variant="secondary" size="large" :disabled="isSubmitting"
            class="group-create__reset" @click="handleReset">
            重置表单
          </BaseButton>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.group-create {
  min-height: 100vh;
  padding: 16px;
  background: var(--semantic-bg-page);
}

.group-create__container {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 16px;
}

.group-create__header {
  text-align: center;
  margin-bottom: 32px;
}

.group-create__title {
  font-size: 28px;
  font-weight: 700;
  color: var(--semantic-text-primary);
  margin: 0 0 8px 0;
}

.group-create__subtitle {
  font-size: 14px;
  color: var(--semantic-text-tertiary);
  margin: 0;
}

.group-create__form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.group-create__section {
  background: var(--semantic-bg-card);
  border-radius: var(--card-radius);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

.group-create__section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--semantic-text-primary);
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--semantic-border-soft);
}

.group-create__field {
  margin-bottom: 16px;
}

.group-create__field:last-child {
  margin-bottom: 0;
}

.group-create__label-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}

.group-create__label {
  font-size: 14px;
  font-weight: 500;
  color: var(--semantic-text-primary);
}

.group-create__required {
  color: var(--semantic-danger);
  font-size: 14px;
  font-weight: 500;
}

.group-create__field-hint {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.group-create__char-count {
  font-size: 12px;
  color: var(--semantic-text-tertiary);
}

.group-create__char-count--warning {
  color: var(--semantic-warn);
}

.group-create__textarea-wrapper {
  position: relative;
}

.group-create__textarea {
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

.group-create__textarea::placeholder {
  color: var(--semantic-text-placeholder);
}

.group-create__textarea:focus {
  border-color: var(--input-focus-border);
  box-shadow: var(--shadow-input-focus);
}

.group-create__textarea--error {
  border-color: var(--semantic-danger);
}

.group-create__textarea--error:focus {
  box-shadow: var(--shadow-input-error);
}

.group-create__textarea:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.group-create__textarea-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.group-create__error {
  display: block;
  font-size: 12px;
  color: var(--semantic-danger);
  margin-top: 4px;
}

.group-create__uploader {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.group-create__uploader-hint {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.group-create__uploader-hint p {
  font-size: 12px;
  color: var(--semantic-text-tertiary);
  margin: 0;
}

.group-create__actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 8px;
}

.group-create__submit {
  width: 100%;
}

.group-create__reset {
  width: 100%;
}

@media (min-width: 480px) {
  .group-create {
    padding: 24px;
  }

  .group-create__container {
    padding: 32px 24px;
  }

  .group-create__title {
    font-size: 32px;
  }

  .group-create__section {
    padding: 24px;
  }
}

@media (min-width: 768px) {
  .group-create__actions {
    flex-direction: row;
    gap: 16px;
  }

  .group-create__submit,
  .group-create__reset {
    flex: 1;
  }
}
</style>
