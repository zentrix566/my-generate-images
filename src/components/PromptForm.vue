<script setup>
import { computed, ref } from 'vue'

const emit = defineEmits(['expanded'])

// expand：给个大概，调用大模型扩写；direct：已有完整提示词，直接进入生图确认。
const mode = ref('expand')
const input = ref('')
const loading = ref(false)
const error = ref('')

const ui = computed(() =>
  mode.value === 'expand'
    ? {
        label: '主题 / 想法（例如：赛博朋克橘猫、秋天的森林咖啡馆）',
        placeholder: '用一句话描述你想要的画面，剩下交给大模型扩写',
        rows: 2,
        button: '生成详细提示词',
        busy: '正在扩写…',
      }
    : {
        label: '完整提示词（直接使用，不经过大模型改写）',
        placeholder: '粘贴你已经写好的完整提示词，确认后直接生图',
        rows: 6,
        button: '下一步：确认生图',
        busy: '处理中…',
      },
)

function setMode(value) {
  mode.value = value
  error.value = ''
}

async function submit() {
  error.value = ''
  const value = input.value.trim()
  if (!value) {
    error.value = mode.value === 'expand' ? '请先输入简短提示词。' : '请先输入完整提示词。'
    return
  }

  // 直接模式：跳过扩写，原样进入确认区。
  if (mode.value === 'direct') {
    emit('expanded', { shortPrompt: value, detailedPrompt: value })
    return
  }

  loading.value = true
  try {
    const resp = await fetch('/api/expand-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shortPrompt: value }),
    })
    const data = await resp.json()
    if (!resp.ok) throw new Error(data.error || '扩写失败')
    emit('expanded', { shortPrompt: value, detailedPrompt: data.detailedPrompt })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="card">
    <h2><span class="step-tag">1</span>输入提示词</h2>

    <div class="seg">
      <button class="seg-btn" :class="{ active: mode === 'expand' }" @click="setMode('expand')">
        AI 扩写（给个大概）
      </button>
      <button class="seg-btn" :class="{ active: mode === 'direct' }" @click="setMode('direct')">
        直接生图（已有提示词）
      </button>
    </div>

    <div v-if="error" class="error">{{ error }}</div>
    <div class="field">
      <label>{{ ui.label }}</label>
      <textarea
        v-model="input"
        :rows="ui.rows"
        :placeholder="ui.placeholder"
        @keydown.ctrl.enter="submit"
      ></textarea>
    </div>
    <div class="actions">
      <button class="btn-primary" :disabled="loading" @click="submit">
        <span v-if="loading" class="spinner"></span>
        {{ loading ? ui.busy : ui.button }}
      </button>
    </div>
  </section>
</template>
