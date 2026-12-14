<template>
  <v-app class="about-app">
    <v-app-bar flat color="surface" height="64" class="page-bar">
      <v-btn icon variant="text" href="../" aria-label="返回首页">
        <v-icon :icon="mdiArrowLeft" />
      </v-btn>
      <v-toolbar-title class="text-title-large">关于</v-toolbar-title>
    </v-app-bar>

    <v-main>
      <v-container class="about-container">

        <!-- 简介 -->
        <section class="hero">
          <h1 class="hero-title">ExamSchedule</h1>
          <p class="hero-subtitle">不只是考试看板。</p>
          <p class="hero-desc">
            面向教室大屏的考试信息展示工具。部署到任意静态托管就能用，
            不需要数据库，也不需要服务器端程序。
          </p>
          <div class="hero-actions">
            <v-btn
              variant="flat"
              color="primary"
              size="large"
              rounded="pill"
              href="https://github.com/ExamAware/ExamSchedule"
              target="_blank"
            >
              <v-icon :icon="mdiGithub" start />
              GitHub 仓库
            </v-btn>
            <v-btn
              variant="outlined"
              size="large"
              rounded="pill"
              href="https://docs.examaware.tech/app/web/web-deploy.html"
              target="_blank"
            >
              <v-icon :icon="mdiBookOpenPageVariantOutline" start />
              部署文档
              <v-icon :icon="mdiOpenInNew" end size="16" />
            </v-btn>
          </div>
        </section>

        <!-- 功能 -->
        <h2 class="group-title">功能</h2>
        <v-row dense>
          <v-col v-for="f in features" :key="f.title" cols="12" sm="6">
            <v-card class="feature-card" variant="flat">
              <v-card-text>
                <v-icon :icon="f.icon" size="28" color="primary" class="mb-3" />
                <div class="feature-title">{{ f.title }}</div>
                <p class="feature-desc">{{ f.desc }}</p>
                <ul class="feature-points">
                  <li v-for="p in f.points" :key="p">{{ p }}</li>
                </ul>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- 使用 -->
        <h2 class="group-title">使用</h2>
        <v-card variant="flat" class="info-card">
          <v-card-text>
            <p class="mb-3">
              把整个目录放到任意静态托管（GitHub Pages、Nginx、校园内网都行），
              打开首页即可进入考试看板或配置编辑器。
            </p>
            <p class="mb-3">
              看板读取配置的优先级：
              <code>?config=</code> 分享链接 →
              <code>localStorage</code> 本机保存 →
              <code>exam_config.json</code> 默认文件。
            </p>
            <p class="mb-0">
              时间广播和看板的配置文件分开存放，分别在 <code>time/</code> 与 <code>exam/</code> 目录下。
            </p>
          </v-card-text>
        </v-card>

        <!-- 参与 -->
        <h2 class="group-title">参与</h2>
        <v-row dense>
          <v-col v-for="c in contacts" :key="c.label" cols="12" sm="4">
            <v-card variant="flat" class="contact-card" :href="c.href" target="_blank" ripple>
              <v-card-text class="d-flex align-center ga-3">
                <v-icon :icon="c.icon" size="24" color="primary" />
                <div>
                  <div class="contact-label">{{ c.label }}</div>
                  <div class="contact-value">{{ c.value }}</div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
        <p class="hint">
          Issue 和 Pull Request 都欢迎。改动编辑器前先跑一次
          <code>npm install</code> 和 <code>npm run build</code>，产物也要一起提交。
        </p>

        <!-- 许可证 -->
        <h2 class="group-title">许可证</h2>
        <v-expansion-panels variant="accordion" flat>
          <v-expansion-panel>
            <v-expansion-panel-title>
              <v-icon :icon="mdiScaleBalance" size="20" class="mr-2" />
              GNU General Public License v3.0
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <pre class="license">{{ license }}</pre>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <p class="footer">&copy; 2024-2025 ExamAware 开发团队</p>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import {
  mdiArrowLeft, mdiGithub, mdiBookOpenPageVariantOutline, mdiOpenInNew,
  mdiViewDashboardOutline, mdiBullhornOutline, mdiPencilOutline, mdiCellphoneLink,
  mdiAccountGroupOutline, mdiScaleBalance, mdiInformationOutline
} from '../lib/icons.js'

const license = ref('正在加载许可证内容…')

const features = [
  {
    icon: mdiViewDashboardOutline,
    title: '考试看板',
    desc: '大屏上实时显示当前科目、起止时间、剩余时间和考试状态。',
    points: ['全屏显示', '时间偏移与考场号', '临时编辑提示语', '四套主题，含 Material You 取色']
  },
  {
    icon: mdiBullhornOutline,
    title: '时间广播',
    desc: '按考试进程播放预置音频，开考前、结束前都可以设提醒。',
    points: ['自定义提醒队列', '本地音频文件', '可导入导出配置']
  },
  {
    icon: mdiPencilOutline,
    title: '配置编辑器',
    desc: '不用手写 JSON，用表单录排考信息。',
    points: ['批量粘贴 Excel 内容', '宽松时间解析', '保存到本机 / 导出 / 分享链接']
  },
  {
    icon: mdiCellphoneLink,
    title: '触屏与手机',
    desc: '按教室一体机和手机的尺寸做交互。',
    points: ['48px 触控目标', '窄屏单列卡片', '底部固定操作条', '日期时间选择器']
  }
]

const contacts = [
  {
    icon: mdiAccountGroupOutline,
    label: '用户交流群',
    value: '901670561',
    href: 'https://github.com/ExamAware/ExamSchedule'
  },
  {
    icon: mdiInformationOutline,
    label: '问题反馈',
    value: 'GitHub Issues',
    href: 'https://github.com/ExamAware/ExamSchedule/issues'
  },
  {
    icon: mdiBookOpenPageVariantOutline,
    label: '文档',
    value: 'docs.examaware.tech',
    href: 'https://docs.examaware.tech/app/web/web-deploy.html'
  }
]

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
}
.page-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.about-container {
  max-width: 860px;
  padding-top: 32px;
  padding-bottom: 48px;
}

/* 简介 */
.hero {
  padding: 8px 0 32px;
}
.hero-title {
  font-size: 44px;
  line-height: 1.15;
  font-weight: 500;
  margin: 0 0 8px;
}
.hero-subtitle {
  font-size: 20px;
  color: rgb(var(--v-theme-primary));
  margin: 0 0 16px;
}
.hero-desc {
  font-size: 16px;
  line-height: 1.7;
  color: rgba(var(--v-theme-on-surface), .72);
  max-width: 620px;
  margin: 0 0 24px;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* 分组标题 */
.group-title {
  font-size: 15px;
  font-weight: 500;
  letter-spacing: .6px;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), .55);
  margin: 32px 0 12px;
}

/* 功能卡 */
.feature-card {
  height: 100%;
  background: rgb(var(--v-theme-surface)) !important;
  border-radius: 16px !important;
}
.feature-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 6px;
}
.feature-desc {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(var(--v-theme-on-surface), .7);
  margin: 0 0 10px;
}
.feature-points {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.9;
  color: rgba(var(--v-theme-on-surface), .62);
}

/* 说明卡 */
.info-card {
  background: rgb(var(--v-theme-surface)) !important;
  border-radius: 16px !important;
  font-size: 14px;
  line-height: 1.8;
}

/* 联系卡 */
.contact-card {
  height: 100%;
  background: rgb(var(--v-theme-surface)) !important;
  border-radius: 14px !important;
  text-decoration: none;
  color: inherit;
}
.contact-label {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), .6);
}
.contact-value {
  font-size: 15px;
  font-weight: 500;
}

.hint {
  font-size: 13px;
  line-height: 1.7;
  color: rgba(var(--v-theme-on-surface), .6);
  margin: 12px 0 0;
}

/* 许可证 */
.license {
  font-size: 12px;
  line-height: 1.7;
  color: rgba(var(--v-theme-on-surface), .72);
  white-space: pre-wrap;
  max-height: 360px;
  overflow-y: auto;
  margin: 0;
}

.footer {
  text-align: center;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), .5);
  margin: 40px 0 0;
}

code {
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), .07);
  font-family: 'Roboto Mono', Consolas, monospace;
  font-size: .9em;
}

@media (max-width: 640px) {
  .about-container { padding-top: 16px; }
  .hero-title { font-size: 32px; }
  .hero-subtitle { font-size: 17px; }
  .hero-desc { font-size: 15px; }
  .group-title { margin-top: 24px; }
}
</style>
