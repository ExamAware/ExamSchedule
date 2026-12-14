<template>
  <v-app class="home-app">
    <v-app-bar flat color="surface" height="64" class="home-bar">
      <div class="brand">
        <img :src="logoSrc" alt="ExamSchedule" class="project-logo" />
        <span class="brand-name">ExamSchedule</span>
      </div>
      <v-spacer />
      <v-btn
        variant="text"
        rounded="pill"
        href="./settings/"
        :icon="smAndDown"
        aria-label="外观设置"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" :style="smAndDown ? '' : 'margin-right:6px'">
          <path d="M12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7zm7.4-2.6l2.1 1.6-2 3.4-2.5-1a7.6 7.6 0 0 1-1.7 1l-.4 2.6h-4l-.4-2.6a7.6 7.6 0 0 1-1.7-1l-2.5 1-2-3.4 2.1-1.6a7.7 7.7 0 0 1 0-2l-2.1-1.6 2-3.4 2.5 1a7.6 7.6 0 0 1 1.7-1L11.9 2h4l.4 2.6c.6.2 1.2.6 1.7 1l2.5-1 2 3.4-2.1 1.6c.1.6.1 1.4 0 2z"/>
        </svg>
        <template v-if="!smAndDown">外观</template>
      </v-btn>
      <v-btn
        variant="text"
        rounded="pill"
        href="./about/"
        :icon="smAndDown"
        aria-label="关于"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" :style="smAndDown ? '' : 'margin-right:6px'">
          <path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/>
        </svg>
        <template v-if="!smAndDown">关于</template>
      </v-btn>
      <v-btn
        icon
        variant="text"
        href="https://github.com/ExamAware/ExamSchedule"
        target="_blank"
        aria-label="GitHub 仓库"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
          <path d="M12 2A10 10 0 0 0 8.8 21.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7 1 .7 2v3c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>
        </svg>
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
          <div class="nav-icon" v-html="item.icon"></div>
          <div class="nav-title">{{ item.title }}</div>
          <div class="nav-sub">{{ item.sub }}</div>
        </v-card>
      </li>
    </ul>
      </div>
    </v-main>



    <div class="copyright">&copy; 2024-2025 ExamAware开发团队 版权所有</div>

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

const { smAndDown } = useDisplay()
const logoSrc = './icon.png'

const navItems = [
  {
    to: './time/',
    title: '电子钟表',
    sub: '大字时钟 · 字号可调',
    icon: '<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.1.8-1.3-4.5-2.7V7z"/></svg>'
  },
  {
    to: './exam/',
    title: '考试信息',
    sub: '看板 & 广播',
    icon: '<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/></svg>'
  },
  {
    to: './edit/',
    title: '配置编辑器',
    sub: '表单 / 导入 / 分享链接',
    icon: '<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>'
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

onMounted(async () => {
  checkAprilFools()
  try {
    const res = await fetch('./announcement.json')
    if (!res.ok) return
    const data = await res.json()
    if (data && data.show && data.content) {
      announceHtml.value = data.content
      announceOpen.value = true
    }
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
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 8px;
}
.brand-name {
  font-size: 20px;
  font-weight: 500;
  letter-spacing: .2px;
}
.project-logo {
  width: 30px;
  height: 30px;
  object-fit: contain;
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
  .brand-name { font-size: 18px; }
  .home-app :deep(.v-overlay__content) {
    max-width: calc(100vw - 32px) !important;
  }
}
</style>
