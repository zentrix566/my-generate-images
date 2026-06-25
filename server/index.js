import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

import dotenv from 'dotenv'
import express from 'express'

import { expandPrompt, generateImage, downloadImage } from './ark.js'
import { saveImage, listImages, IMAGES_DIR, REPO_ROOT } from './storage.js'

// 加载仓库根目录的 .env，与现有 Python 工具共用同一份配置。
dotenv.config({ path: path.join(REPO_ROOT, '.env') })

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = path.resolve(SERVER_DIR, '..')
const PORT = Number(process.env.WEB_PORT) || 8787

const app = express()
app.use(express.json({ limit: '1mb' }))

// 静态托管生成的图片目录。
app.use('/images', express.static(IMAGES_DIR))

// 扩写提示词。
app.post('/api/expand-prompt', async (req, res) => {
  try {
    const shortPrompt = String(req.body?.shortPrompt || '').trim()
    if (!shortPrompt) {
      return res.status(400).json({ error: '请填写简短提示词。' })
    }
    const detailedPrompt = await expandPrompt(shortPrompt)
    res.json({ detailedPrompt })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 生成并保存图片。
app.post('/api/generate-image', async (req, res) => {
  try {
    const prompt = String(req.body?.prompt || '').trim()
    if (!prompt) {
      return res.status(400).json({ error: '请填写用于生图的提示词。' })
    }
    const theme = String(req.body?.title || '').trim() || prompt
    const size = String(req.body?.size || '2K')
    const format = String(req.body?.format || 'png')
    const watermark = Boolean(req.body?.watermark)

    const { imageUrl, model, baseUrl, raw } = await generateImage({ prompt, size, format, watermark })
    const bytes = await downloadImage(imageUrl)

    const saved = await saveImage({
      bytes,
      format,
      theme,
      metadata: {
        prompt,
        title: theme,
        model,
        size,
        output_format: format,
        watermark,
        base_url: baseUrl,
        image_url: imageUrl,
        response: raw,
      },
    })

    res.json(saved)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 历史图片列表。
app.get('/api/images', async (_req, res) => {
  try {
    const images = await listImages()
    res.json({ images })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 生产模式下托管打包后的前端。
const distDir = path.join(WEB_ROOT, 'dist')
if (existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      maxAge: 0,
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
        res.setHeader('Pragma', 'no-cache')
        res.setHeader('Expires', '0')
      },
    })
  )
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/images')) return next()
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    res.setHeader('Pragma', 'no-cache')
    res.setHeader('Expires', '0')
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`服务已启动：http://localhost:${PORT}`)
  console.log(`图片输出目录：${IMAGES_DIR}`)
})
