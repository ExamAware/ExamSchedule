<template>
  <v-app class="about-app">
    <v-app-bar flat color="surface" height="64" class="page-bar">
      <v-btn icon variant="text" href="../" aria-label="返回首页">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
          <path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/>
        </svg>
      </v-btn>
      <v-toolbar-title class="text-title-large">关于 ExamSchedule</v-toolbar-title>
    </v-app-bar>

    <v-main>
      <v-container class="about-container">

      <v-card class="section" variant="flat">
        <v-card-item>
          <v-card-title class="section-title">功能特点</v-card-title>
        </v-card-item>
        <v-card-text>
          <ul class="feature-list">
            <li>
              <strong>考试看板</strong>
              <ul>
                <li>实时显示当前时间、考试科目、时间及状态</li>
                <li>支持全屏显示</li>
                <li>支持设置时间偏移和考场信息</li>
                <li>支持临时编辑消息</li>
              </ul>
            </li>
            <li>
              <strong>时间广播</strong>
              <ul>
                <li>支持自定义广播配置</li>
                <li>支持打开本地 json 配置</li>
              </ul>
            </li>
            <li>
              <strong>配置编辑器</strong>
              <ul>
                <li>表单录入，支持批量粘贴与宽松时间解析</li>
                <li>保存到本机、导出文件、生成分享链接</li>
                <li>触屏与手机端优化</li>
              </ul>
            </li>
          </ul>
        </v-card-text>
      </v-card>

      <v-card class="section" variant="flat">
        <v-card-item>
          <v-card-title class="section-title">部署说明</v-card-title>
        </v-card-item>
        <v-card-text>
          <p>
            您可以访问
            <a href="https://docs.examaware.tech/app/web/web-deploy.html" class="doc-link">部署教程</a>
            了解详细的部署方法。
          </p>
          <p>注意：广播与看板的配置文件是分开存储于两个文件夹之下的。</p>
        </v-card-text>
      </v-card>

      <v-card class="section" variant="flat">
        <v-card-item>
          <v-card-title class="section-title">开发信息</v-card-title>
        </v-card-item>
        <v-card-text>
          <ul class="feature-list">
            <li>主分支 (main) 提供稳定版本</li>
            <li>开发分支 (dev) 进行新功能开发</li>
          </ul>
        </v-card-text>
      </v-card>

      <v-card class="section" variant="flat">
        <v-card-item>
          <v-card-title class="section-title">许可证</v-card-title>
        </v-card-item>
        <v-card-text>
          <p>本项目采用 GNU General Public License v3.0</p>
          <pre class="license">{{ license }}</pre>
        </v-card-text>
      </v-card>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const license = ref('正在加载许可证内容...')

onMounted(async () => {
  try {
    const res = await fetch('../LICENSE')
    if (!res.ok) throw new Error('HTTP ' + res.status)
    license.value = await res.text()
  } catch (e) {
    license.value = '加载许可证内容失败：' + e.message
  }
})
</script>

<style>
html, body, #app { margin: 0; }
.about-app {
  background: rgb(var(--v-theme-background)) !important;
  color: rgb(var(--v-theme-on-background));
  min-height: 100vh;
  font-family: 'Roboto', 'HarmonyOS Sans SC', sans-serif;
  line-height: 1.6;
}
.page-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.about-container {
  max-width: 840px;
  padding-top: 24px;
  padding-bottom: 40px;
}
.section {
  margin-bottom: 24px;
  background: rgb(var(--v-theme-surface));
}
.section-title {
  color: rgb(var(--v-theme-primary));
  font-size: 22px;
  font-weight: 500;
}
.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.feature-list > li {
  margin-bottom: 16px;
}
.feature-list > li:last-child { margin-bottom: 0; }
.feature-list ul { padding-left: 20px; margin: 4px 0 0; }
.doc-link { color: rgb(var(--v-theme-primary)); }
.license {
  font-size: .9em;
  color: rgb(var(--v-theme-primary));
  white-space: pre-wrap;
  max-height: 400px;
  overflow-y: auto;
  padding: 16px;
  background: rgba(var(--v-theme-on-surface), .04);
  border-radius: 8px;
}
@media (max-width: 640px) {
  .about-container { padding-top: 12px; }
}
</style>
