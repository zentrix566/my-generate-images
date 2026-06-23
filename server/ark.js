// 火山引擎 Ark 客户端：复用 .env 中的 AGENT_API_KEY / AGENT_BASE_URL。
// 对话用 OpenAI 兼容的 /chat/completions，生图用 /images/generations。

function getConfig() {
  const apiKey = process.env.AGENT_API_KEY
  if (!apiKey) {
    throw new Error('AGENT_API_KEY 未设置，请在仓库根目录 .env 中填入火山 Ark Key。')
  }
  const baseUrl = (process.env.AGENT_BASE_URL || 'https://ark.cn-beijing.volces.com/api/plan/v3').replace(/\/$/, '')
  return {
    apiKey,
    baseUrl,
    chatModel: process.env.CHAT_MODEL || 'ark-code-latest',
    imageModel: process.env.IMAGE_MODEL || 'doubao-seedream-5.0-lite',
  }
}

const SYSTEM_PROMPT = [
  '你是一名资深的 AI 绘画提示词工程师。',
  '用户会给你一个简短的主题或想法，你要把它扩写成一段细节丰富、可直接用于文生图模型的提示词。',
  '要求：',
  '1. 补充主体、风格、构图、光影、色彩、镜头、画质等关键细节；',
  '2. 保持与用户输入相同的语言（中文输入就用中文输出）；',
  '3. 只输出最终提示词正文，不要任何解释、前后缀、引号或标题。',
].join('\n')

// 把简短提示词扩写成详细提示词。
export async function expandPrompt(shortPrompt) {
  const { apiKey, baseUrl, chatModel } = getConfig()
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: chatModel,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: shortPrompt },
      ],
      temperature: 0.8,
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`扩写提示词失败（${response.status}）：${detail}`)
  }

  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content || !String(content).trim()) {
    throw new Error('扩写提示词失败：模型未返回内容。')
  }
  return String(content).trim()
}

// 调用生图接口，返回图片 URL 与原始响应摘要。
export async function generateImage({ prompt, size = '2K', format = 'png', watermark = false }) {
  const { apiKey, baseUrl, imageModel } = getConfig()
  const response = await fetch(`${baseUrl}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: imageModel,
      prompt,
      size,
      output_format: format,
      response_format: 'url',
      watermark,
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`生图失败（${response.status}）：${detail}`)
  }

  const data = await response.json()
  const imageUrl = data?.data?.[0]?.url
  if (!imageUrl) {
    throw new Error(`生图失败：接口未返回图片 URL。${JSON.stringify(data)}`)
  }
  return { imageUrl, model: imageModel, baseUrl, raw: data }
}

// 下载图片 URL 为二进制数据。
export async function downloadImage(imageUrl) {
  const response = await fetch(imageUrl)
  if (!response.ok) {
    throw new Error(`下载图片失败（${response.status}）。`)
  }
  const arrayBuffer = await response.arrayBuffer()
  return Buffer.from(arrayBuffer)
}
