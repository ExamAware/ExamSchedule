import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

// 页面模板在 editor/，组件源码在 src/，构建产物先落到 build/
// 再由 scripts/deploy.mjs 分发到各页面目录
export default defineConfig({
  base: './',
  plugins: [
    vue({ template: { transformAssetUrls } }),
    Vuetify({ autoImport: true })
  ],
  build: {
    outDir: 'build',
    emptyOutDir: true,
    assetsDir: 'bundle',
    target: 'es2019',
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'editor/home.html'),
        about: resolve(__dirname, 'editor/about.html'),
        time: resolve(__dirname, 'editor/time.html'),
        edit: resolve(__dirname, 'editor/edit.html'),
        settings: resolve(__dirname, 'editor/settings.html'),
        exam: resolve(__dirname, 'editor/exam.html')
      }
    }
  }
})
