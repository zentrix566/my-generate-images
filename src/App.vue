<script setup>
import { ref } from 'vue'
import PromptForm from './components/PromptForm.vue'
import PromptConfirm from './components/PromptConfirm.vue'
import ImageResult from './components/ImageResult.vue'
import Gallery from './components/Gallery.vue'

const detailedPrompt = ref('')
const defaultTitle = ref('')
const showConfirm = ref(false)
const result = ref(null)
const gallery = ref(null)

function onExpanded(payload) {
  detailedPrompt.value = payload.detailedPrompt
  defaultTitle.value = payload.shortPrompt
  showConfirm.value = true
  result.value = null
}

function onGenerated(data) {
  result.value = data
  gallery.value?.load()
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>AI 生图工作台</h1>
      <p>给个大概让大模型扩写，或直接用你已有的完整提示词 → 确认后生图 → 自动保存到 outputs/images</p>
    </header>

    <PromptForm @expanded="onExpanded" />

    <PromptConfirm
      v-if="showConfirm"
      :detailed-prompt="detailedPrompt"
      :default-title="defaultTitle"
      @generated="onGenerated"
    />

    <ImageResult v-if="result" :result="result" />

    <Gallery ref="gallery" />
  </div>
</template>
