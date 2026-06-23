<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  detailedPrompt: { type: String, default: '' },
  defaultTitle: { type: String, default: '' },
})
const emit = defineEmits(['generated'])

const prompt = ref(props.detailedPrompt)
const title = ref(props.defaultTitle)
const size = ref('2K')
const format = ref('png')
const loading = ref(false)
const error = ref('')

watch(
  () => props.detailedPrompt,
  (value) => {
    prompt.value = value
  },
)
watch(
  () => props.defaultTitle,
  (value) => {
    title.value = value
  },
)

async function generate() {
  error.value = ''
  if (!prompt.value.trim()) {
    error.value = '提示词不能为空。'
    return
  }
  loading.value = true
  try {
    const resp = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt.value.trim(),
        title: title.value.trim(),
        size: size.value,
        format: format.value,
      }),
    })
    const data = await resp.json()
    if (!resp.ok) throw new Error(data.error || '生图失败')
    emit('generated', data)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="card">
    <h2><span class="step-tag">2</span>确认提示词并生图</h2>
    <div v-if="error" class="error">{{ error }}</div>
    <div class="field">
      <label>详细提示词（可继续编辑）</label>
      <textarea v-model="prompt" rows="6"></textarea>
    </div>
    <div class="row">
      <div class="field">
        <label>主题 / 标题（用于文件名，默认取你的简短提示词）</label>
        <input v-model="title" type="text" placeholder="图片主题" />
      </div>
      <div class="field" style="max-width: 140px">
        <label>尺寸</label>
        <select v-model="size">
          <option value="1K">1K</option>
          <option value="2K">2K</option>
          <option value="4K">4K</option>
        </select>
      </div>
      <div class="field" style="max-width: 140px">
        <label>格式</label>
        <select v-model="format">
          <option value="png">png</option>
          <option value="jpeg">jpeg</option>
        </select>
      </div>
    </div>
    <div class="actions">
      <button class="btn-primary" :disabled="loading" @click="generate">
        <span v-if="loading" class="spinner"></span>
        {{ loading ? '正在生图…' : '确认并生图' }}
      </button>
    </div>
  </section>
</template>
