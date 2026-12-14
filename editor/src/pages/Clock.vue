<template>
  <v-app class="clock-app">
    <v-app-bar flat color="surface" height="64" class="page-bar">
      <v-btn icon variant="text" href="../" aria-label="返回首页">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
          <path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/>
        </svg>
      </v-btn>
      <v-toolbar-title class="text-title-large">电子钟表</v-toolbar-title>
    </v-app-bar>

    <v-main class="clock-main">
      <v-card class="clock-card" variant="flat">
        <v-card-text class="text-center">
          <div class="clock-label">当前时间：</div>
          <div class="clock-time" :style="{ fontSize: fontSize + 'px', fontFamily: font }">{{ time }}</div>

          <div class="clock-controls">
            <v-select
              v-model="font"
              :items="fonts"
              density="comfortable"
              variant="solo"
              hide-details
              rounded="pill"
              class="font-select"
            />
            <v-text-field
              v-model.number="fontSize"
              type="number"
              min="10"
              max="500"
              step="5"
              suffix="px"
              density="comfortable"
              variant="solo"
              hide-details
              rounded="pill"
              class="font-size-input"
            />
            <v-btn variant="tonal" rounded="pill" size="large" @click="stepSize(-5)">减小字号</v-btn>
            <v-btn variant="tonal" rounded="pill" size="large" @click="stepSize(5)">增大字号</v-btn>
            <v-btn variant="flat" rounded="pill" size="large" color="primary" @click="toggleFullscreen">全屏 / 还原</v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-main>
  </v-app>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const fonts = [
  'Roboto', 'DM Sans', 'Inter', 'Space Mono', 'Work Sans', 'Libre Franklin',
  '微软雅黑', '黑体', '宋体'
]
const font = ref('Roboto')
const fontSize = ref(160)
const time = ref('')

let timer = null

function tick() {
  time.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function stepSize(delta) {
  fontSize.value = Math.min(500, Math.max(10, (Number(fontSize.value) || 160) + delta))
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen && document.documentElement.requestFullscreen()
  } else if (document.exitFullscreen) {
    document.exitFullscreen()
  }
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<style>
html, body, #app { margin: 0; }
.clock-app {
  background: rgb(var(--v-theme-background)) !important;
  color: rgb(var(--v-theme-on-background));
  min-height: 100vh;
  padding: 20px;
  font-family: 'Roboto', 'HarmonyOS Sans SC', sans-serif;
}
.page-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.clock-main {
  display: flex !important;
  align-items: center;
  justify-content: center;
  padding: 24px 16px !important;
}
.clock-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 24px !important;
  min-width: min(880px, 100%);
  padding: 16px;
}
.clock-time {
  margin: 0;
  color: rgb(var(--v-theme-primary));
  font-weight: 400;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.clock-label {
  font-size: 1.8rem;
  margin-bottom: 24px;
  color: rgb(var(--v-theme-on-surface));
}
.clock-controls {
  margin-top: 32px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
}
.font-select { max-width: 220px; }

.font-size-input { max-width: 140px; }
.clock-app .v-field {
  background: rgba(var(--v-theme-on-surface), .05);
}
.clock-app .v-field__input { color: rgb(var(--v-theme-on-surface)); }
@media (max-width: 640px) {
  .clock-card { padding: 8px; }
  .clock-label { font-size: 1.2rem; margin-bottom: 12px; }
  .clock-controls { margin-top: 20px; gap: 8px; }
}
</style>
