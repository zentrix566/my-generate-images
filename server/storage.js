import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// outputs 位于仓库根目录，图片和元数据分目录存放，与 python/ 下的辅助工具共用。
const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(SERVER_DIR, '..')
export const IMAGES_DIR = path.join(REPO_ROOT, 'outputs', 'images')
export const METADATA_DIR = path.join(REPO_ROOT, 'outputs', 'metadata')

// 文件名：仅使用时间戳，简洁明了。
export function buildFileStem() {
  const now = new Date()
  const pad = (n) =&gt; String(n).padStart(2, '0')
  return (
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  )
}

// 保存图片字节与同名 .json 元数据，返回文件名与可访问 URL。
export async function saveImage({ bytes, format, theme, metadata }) {
  await fs.mkdir(IMAGES_DIR, { recursive: true })
  await fs.mkdir(METADATA_DIR, { recursive: true })
  const stem = buildFileStem()
  const imageName = `${stem}.${format}`
  const imagePath = path.join(IMAGES_DIR, imageName)
  const metadataPath = path.join(METADATA_DIR, `${stem}.json`)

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

  const imageFiles = entries.filter((name) =&gt; /\.(png|jpe?g|webp)$/i.test(name))
  imageFiles.sort((a, b) =&gt; (a &lt; b ? 1 : a &gt; b ? -1 : 0))

  const results = []
  for (const filename of imageFiles) {
    const stem = filename.replace(/\.[^.]+$/, '')
    let metadata = null
    try {
      const raw = await fs.readFile(path.join(METADATA_DIR, `${stem}.json`), 'utf-8')
      metadata = JSON.parse(raw)
    } catch {
      metadata = null
    }
    results.push({ filename, url: `/images/${filename}`, metadata })
  }
  return results
}
