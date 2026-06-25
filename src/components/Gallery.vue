<script setup>
import { computed, onMounted, ref } from 'vue'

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

const recentImages = computed(() => images.value.slice(0, 3))
const totalCount = computed(() => images.value.length)

onMounted(load)
defineExpose({ load })
</script>

<template>
  <section class="card">
    <h2>历史图片（保存在 outputs/images，不会覆盖）</h2>
    <p v-if="loading" class="empty">加载中…</p>
    <p v-else-if="!images.length" class="empty">还没有生成过图片。</p>
    <template v-else>
      <p class="hint">
        仅展示最近 3 条，共 {{ totalCount }} 条。所有图片保存在 outputs/images 目录。
      </p>
      <div class="gallery-grid">
        <a
          v-for="item in recentImages"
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
    </template>
  </section>
</template>
