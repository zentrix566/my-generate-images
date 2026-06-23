import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// outputs/images 位于仓库根目录，与 python/ 下的辅助工具共用同一输出目录。
const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(SERVER_DIR, '..')
export const IMAGES_DIR = path.join(REPO_ROOT, 'outputs', 'images')

// 复刻 Python generator.py 的 slugify：小写、空白转连字符、保留中文与单词字符。
export function slugify(text) {
  let value = String(text || '').toLowerCase().trim()
  value = value.replace(/\s+/g, '-')
  value = value.replace(/[^\w\-\u4e00-\u9fff]+/g, '')
  value = value.replace(/-+/g, '-')
  return value
}

// 文件名：时间戳-主题-随机后缀，随机后缀保证不覆盖。
export function buildFileStem(theme) {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const timestamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  const slug = slugify(theme).slice(0, 40).replace(/^-+|-+$/g, '') || 'image'
  const suffix = randomBytes(4).toString('hex')
  return `${timestamp}-${slug}-${suffix}`
}

// 保存图片字节与同名 .json 元数据，返回文件名与可访问 URL。
export async function saveImage({ bytes, format, theme, metadata }) {
  await fs.mkdir(IMAGES_DIR, { recursive: true })
  const stem = buildFileStem(theme)
  const imageName = `${stem}.${format}`
  const imagePath = path.join(IMAGES_DIR, imageName)
  const metadataPath = path.join(IMAGES_DIR, `${stem}.json`)

  await fs.writeFile(imagePath, bytes)

  const fullMetadata = {
    created_at: new Date().toISOString(),
    image_path: imagePath,
    image_file: imageName,
    ...metadata,
  }
  await fs.writeFile(metadataPath, JSON.stringify(fullMetadata, null, 2), 'utf-8')

  return { filename: imageName, url: `/images/${imageName}`, metadata: fullMetadata }
}

// 列出历史图片，按文件名（含时间戳）倒序，附带元数据。
export async function listImages() {
  let entries
  try {
    entries = await fs.readdir(IMAGES_DIR)
  } catch {
    return []
  }

  const imageFiles = entries.filter((name) => /\.(png|jpe?g|webp)$/i.test(name))
  imageFiles.sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))

  const results = []
  for (const filename of imageFiles) {
    const stem = filename.replace(/\.[^.]+$/, '')
    let metadata = null
    try {
      const raw = await fs.readFile(path.join(IMAGES_DIR, `${stem}.json`), 'utf-8')
      metadata = JSON.parse(raw)
    } catch {
      metadata = null
    }
    results.push({ filename, url: `/images/${filename}`, metadata })
  }
  return results
}
