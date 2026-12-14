// 把 build/ 里的多页产物分发到站点目录
//   build/home.html  -> index.html            (./bundle/...)
//   build/about.html -> about/index.html      (../bundle/...)
//   build/time.html  -> time/index.html       (../bundle/...)
//   build/edit.html  -> edit/index.html       (../bundle/...)
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const buildDir = join(root, 'build')

const pages = [
  { from: 'home.html', to: 'index.html', prefix: './bundle/' },
  { from: 'about.html', to: 'about/index.html', prefix: '../bundle/' },
  { from: 'time.html', to: 'time/index.html', prefix: '../bundle/' },
  { from: 'edit.html', to: 'edit/index.html', prefix: '../bundle/' },
  { from: 'settings.html', to: 'settings/index.html', prefix: '../bundle/' }
]

// 1. 资源：build/bundle -> ./bundle
await rm(join(root, 'bundle'), { recursive: true, force: true })
await cp(join(buildDir, 'bundle'), join(root, 'bundle'), { recursive: true })

// 2. 页面
for (const p of pages) {
  const src = await readFile(join(buildDir, p.from), 'utf8')
  const html = p.prefix === './bundle/'
    ? src
    : src.replaceAll('"./bundle/', `"${p.prefix}`).replaceAll("'./bundle/", `'${p.prefix}`)
  const target = join(root, p.to)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html, 'utf8')
  console.log(`${p.from} -> ${p.to}`)
}

// 3. 清掉中间目录
await rm(buildDir, { recursive: true, force: true })
console.log('done')
