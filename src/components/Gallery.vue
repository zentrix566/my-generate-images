<script setup>
import { onMounted, ref } from 'vue'

const images = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    const resp = await fetch('/api/images')
    const data = await resp.json()
    if (resp.ok) images.value = data.images || []
  } finally {
    loading.value = false
  }
}

onMounted(load)
defineExpose({ load })
</script>

<template>
  <section class="card">
    <h2>历史图片（保存在 outputs/images，不会覆盖）</h2>
    <p v-if="loading" class="empty">加载中…</p>
    <p v-else-if="!images.length" class="empty">还没有生成过图片。</p>
    <div v-else class="gallery-grid">
      <a
        v-for="item in images"
        :key="item.filename"
        class="gallery-item"
        :href="item.url"
        target="_blank"
        :title="item.metadata?.prompt || item.filename"
      >
        <img :src="item.url" :alt="item.filename" loading="lazy" />
        <div class="name">{{ item.metadata?.title || item.filename }}</div>
      </a>
    </div>
  </section>
</template>
