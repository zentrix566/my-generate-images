<script setup>
defineProps({
  result: { type: Object, required: true },
})
</script>

<template>
  <section class="card">
    <h2><span class="step-tag">3</span>生成结果</h2>
    <img class="result-image" :src="result.url" :alt="result.filename" />
    <div class="meta">
      <div>文件名：{{ result.filename }}</div>
      <div>保存路径：{{ result.metadata?.image_path }}</div>
      <div v-if="result.metadata?.size">尺寸：{{ result.metadata.size }} ｜ 格式：{{ result.metadata.output_format }}</div>
      <div v-if="result.metadata?.image_url">原始 URL：{{ result.metadata.image_url }}</div>
    </div>
  </section>
</template>
