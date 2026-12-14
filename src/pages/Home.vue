<template>
  <v-app class="home-app">
    <v-app-bar flat color="surface" height="64" class="home-bar">
      <v-toolbar-title class="text-title-large brand-title">ExamSchedule</v-toolbar-title>
      <v-btn
        variant="text"
        rounded="pill"
        href="./settings/"
        :icon="smAndDown"
        aria-label="外观"
      >
        <v-icon :icon="mdiPaletteOutline" start />
        <template v-if="!smAndDown">外观</template>
      </v-btn>
      <v-btn
        variant="text"
        rounded="pill"
        href="./about/"
        :icon="smAndDown"
        aria-label="关于"
      >
        <v-icon :icon="mdiInformationOutline" start />
        <template v-if="!smAndDown">关于</template>
      </v-btn>
      <v-btn
        icon
        variant="text"
        href="https://github.com/ExamAware/ExamSchedule"
        target="_blank"
        aria-label="GitHub 仓库"
      >
        <v-icon :icon="mdiGithub" />
      </v-btn>
    </v-app-bar>

    <v-main class="home-main">
      <div class="home-center">
    <ul class="nav-list">
      <li v-for="item in navItems" :key="item.to">
        <v-card
          class="nav-card"
          variant="flat"
          :href="item.to"
          ripple
        >
          <div class="nav-icon">
            <v-icon :icon="navIcons[item.icon]" size="34" />
          </div>
          <div class="nav-title">{{ item.title }}</div>
          <div class="nav-sub">{{ item.sub }}</div>
        </v-card>
      </li>
    </ul>
      </div>
    </v-main>



    <div class="copyright">&copy; 2024-2026 ExamAware开发团队 版权所有</div>

    <v-dialog v-model="announceOpen" max-width="560" scrollable>
      <v-card>
        <v-card-item>
          <v-card-title class="text-title-large">公告</v-card-title>
        </v-card-item>
        <v-card-text class="announce-body" v-html="announceHtml"></v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" color="primary" @click="announceOpen = false">知道了</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { mdiClockOutline, mdiViewDashboardOutline, mdiPencilOutline, mdiPaletteOutline, mdiInformationOutline, mdiGithub } from '../lib/icons.js'

const { smAndDown } = useDisplay()

const navIcons = {
  clock: mdiClockOutline,
  dashboard: mdiViewDashboardOutline,
  pencil: mdiPencilOutline
}

const navItems = [
  {
    to: './time/',
    title: '电子钟表',
    sub: '数字时钟信息',
    icon: 'clock'
  },
  {
    to: './exam/',
    title: '考试信息',
    sub: '看板 & 广播',
    icon: 'dashboard'
  },
  {
    to: './edit/',
    title: '配置编辑器',
    sub: '导入导出 & 分享链接',
    icon: 'pencil'
  }
]
const announceOpen = ref(false)
const announceHtml = ref('')

function checkAprilFools() {
  const today = new Date()
  if (today.getMonth() === 3 && today.getDate() === 1) {
    if (Math.random() <= 0.75) {
      window.location.href = 'https://www.bilibili.com/video/BV1GJ411x7h7/'
    }
  }
}

const SEEN_KEY = 'announcementSeen'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

// 公告内容是 HTML，取个短 hash 作为标识：内容一改就当新公告
function hashText(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return String(h)
}

function shouldShow(content) {
  try {
    const raw = localStorage.getItem(SEEN_KEY)
    if (!raw) return true
    const seen = JSON.parse(raw)
    if (!seen || typeof seen.t !== 'number') return true
    if (seen.h !== hashText(content)) return true
    return Date.now() - seen.t >= WEEK_MS
  } catch (e) {
    return true
  }
}

function markSeen(content) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify({ h: hashText(content), t: Date.now() }))
  } catch (e) { /* 无痕模式下写不进去 */ }
}

onMounted(async () => {
  checkAprilFools()
  try {
    const res = await fetch('./announcement.json')
    if (!res.ok) return
    const data = await res.json()
    if (!data || !data.show || !data.content) return
    if (!shouldShow(data.content)) return

    announceHtml.value = data.content
    announceOpen.value = true
    markSeen(data.content)
  } catch (e) { /* 没有公告就安静跳过 */ }
})
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
}
.home-app {
  background: rgb(var(--v-theme-background)) !important;
  min-height: 100vh;
  font-family: 'Roboto', 'HarmonyOS Sans SC', sans-serif;
  color: rgb(var(--v-theme-on-background));
}
.home-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.brand-title {
  padding-left: 16px;
}

.home-main {
  display: flex !important;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
}
.home-center {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 0 16px;
}

/* 三张卡片等宽等高 */
.nav-list {
  list-style: none;
  padding: 0;
  margin: 0 auto;
  display: flex;
  align-items: stretch;
  gap: 24px;
  width: 100%;
  max-width: 800px;
  animation: homeFadeInUp .5s ease-out;
}
.nav-list li {
  display: flex;
  flex: 1 1 0;
  min-width: 0;
}
.nav-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  min-height: 180px;
  padding: 28px 20px !important;
  border-radius: 20px !important;
  background: rgb(var(--v-theme-surface)) !important;
  color: rgb(var(--v-theme-on-surface)) !important;
  text-decoration: none;
  transition: transform .2s cubic-bezier(.4,0,.2,1), box-shadow .2s, background .2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .18);
}
.nav-card:hover {
  transform: translateY(-4px);
  background: rgba(var(--v-theme-primary), .10) !important;
  box-shadow: 0 8px 24px rgba(var(--v-theme-primary), .18);
}
.nav-icon {
  color: rgb(var(--v-theme-primary));
  line-height: 0;
}
.nav-title {
  font-size: 20px;
  font-weight: 500;
}
.nav-sub {
  font-size: 14px;
  color: rgb(var(--v-theme-primary));
  min-height: 20px;
}

.home-app .copyright {
  text-align: center;
  font-size: 13px;
  color: rgb(var(--v-theme-primary));
  padding: 16px 0 20px;
}

.announce-body {
  font-size: 15px;
  line-height: 1.8;
  color: rgb(var(--v-theme-on-surface-variant));
  max-height: 60vh;
}
.announce-body :deep(b) {
  color: rgb(var(--v-theme-on-surface));
}

@keyframes homeFadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 640px) {
  .nav-list { flex-direction: column; gap: 12px; }
  .nav-card {
    min-height: 96px;
    padding: 16px 20px !important;
    flex-direction: row;
    justify-content: flex-start;
    text-align: left;
    gap: 16px;
  }
  .nav-card .nav-sub { display: none; }
  .nav-icon svg { width: 28px; height: 28px; }
  .home-app :deep(.v-overlay__content) {
    max-width: calc(100vw - 32px) !important;
  }
}
</style>
