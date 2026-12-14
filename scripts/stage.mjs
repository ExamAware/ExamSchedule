// 把可部署的文件收拢到 dist/，供 CI 上传
import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'dist')

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })

const items = [
  'index.html',
  'bundle',
  'about',
  'time',
  'edit',
  'settings',
  'exam',
  'exam-next',
  'favicon.ico',
  'icon.png',
  'github-icon.png',
  'announcement.json',
  'LICENSE'
]

for (const item of items) {
  try {
    await cp(join(root, item), join(out, item), { recursive: true })
  } catch (e) {
    console.warn('skip', item, e.code)
  }
}

// GitHub Pages 不需要 Jekyll 处理
await writeFile(join(out, '.nojekyll'), '')

console.log('staged -> dist/')
