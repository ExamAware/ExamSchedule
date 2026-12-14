<template>
  <v-app class="clock-app">
    <v-app-bar flat color="surface" height="64" class="page-bar" :class="{ 'bar-hidden': immersive }">
      <v-btn icon variant="text" href="../" aria-label="返回首页">
        <v-icon :icon="mdiArrowLeft" />
      </v-btn>
      <v-toolbar-title class="text-title-large">电子钟表</v-toolbar-title>

      <v-spacer />

      <v-btn icon variant="text" aria-label="进入全屏" @click="toggleFullscreen">
        <v-icon :icon="mdiFullscreen" />
      </v-btn>
      <v-btn icon variant="text" aria-label="显示设置" @click="drawer = true">
        <v-icon :icon="mdiTuneVariant" />
      </v-btn>
    </v-app-bar>

    <v-main class="clock-main" @click="toggleImmersive">
      <div class="stage">
        <div v-if="showDate" class="stage-date">{{ dateText }}</div>
        <div class="stage-time" :style="timeStyle">{{ timeText }}</div>
        <div class="stage-hint" :class="{ 'hint-hidden': immersive }">
          点一下隐藏顶栏，方便投屏
        </div>
      </div>
    </v-main>

    <v-navigation-drawer v-model="drawer" location="right" temporary :width="320">
      <div class="drawer-head">
        <span class="text-title-large">显示</span>
        <v-btn icon variant="text" size="small" aria-label="关闭" @click="drawer = false">
          <v-icon :icon="mdiClose" size="20" />
        </v-btn>
      </div>

      <div class="drawer-body">
        <div class="field">
          <div class="field-label">
            <span>字号</span>
            <span class="field-value">{{ fontSize }} px</span>
          </div>
          <v-slider
            v-model="fontSize"
            :min="60"
            :max="320"
            :step="10"
            color="primary"
            hide-details
          />
        </div>

        <div class="field">
          <div class="field-label"><span>字体</span></div>
          <v-select
            v-model="fontFamily"
            :items="fonts"
            item-title="title"
            item-value="value"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </div>

        <v-divider class="my-2" />

        <v-switch v-model="use24h" label="24 小时制" color="primary" hide-details class="mb-2" />
        <v-switch v-model="showSeconds" label="显示秒" color="primary" hide-details class="mb-2" />
        <v-switch v-model="showDate" label="显示日期" color="primary" hide-details class="mb-4" />

        <v-btn variant="tonal" block rounded="pill" @click="toggleFullscreen">
          <v-icon :icon="mdiFullscreen" start />
          全屏 / 还原
        </v-btn>
      </div>
    </v-navigation-drawer>
  </v-app>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { mdiArrowLeft, mdiClose, mdiFullscreen, mdiTuneVariant } from '../lib/icons.js'

const STORAGE_KEY = 'clockSettings'

const fonts = [
  { title: '系统默认', value: 'system-ui, "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif' },
  { title: '等宽数字', value: '"Roboto Mono", Consolas, "Courier New", monospace' },
  { title: '衬线', value: 'Georgia, "Songti SC", "SimSun", serif' },
  { title: '圆体', value: '"PingFang SC", "HarmonyOS Sans SC", sans-serif' }
]

const drawer = ref(false)
const immersive = ref(false)
const fontSize = ref(180)
const fontFamily = ref(fonts[0].value)
const use24h = ref(true)
const showSeconds = ref(true)
const showDate = ref(true)

const now = ref(new Date())
let timer = null

const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function pad(n) { return n < 10 ? '0' + n : '' + n }

const timeText = computed(() => {
  const d = now.value
  let h = d.getHours()
  let suffix = ''
  if (!use24h.value) {
    suffix = h < 12 ? ' AM' : ' PM'
    h = h % 12 || 12
  }
  const base = (use24h.value ? pad(h) : h) + ':' + pad(d.getMinutes())
  return showSeconds.value ? base + ':' + pad(d.getSeconds()) + suffix : base + suffix
})

const dateText = computed(() => {
  const d = now.value
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 ${weekdays[d.getDay()]}`
})

const timeStyle = computed(() => ({
  // 手机上按视口宽度收一点，避免超宽换行
  fontSize: `min(${fontSize.value}px, 15vw)`,
  fontFamily: fontFamily.value
}))

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const s = JSON.parse(raw)
    if (typeof s.fontSize === 'number') fontSize.value = s.fontSize
    if (s.fontFamily) fontFamily.value = s.fontFamily
    if (typeof s.use24h === 'boolean') use24h.value = s.use24h
    if (typeof s.showSeconds === 'boolean') showSeconds.value = s.showSeconds
    if (typeof s.showDate === 'boolean') showDate.value = s.showDate
  } catch (e) { /* 忽略损坏的设置 */ }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      fontSize: fontSize.value,
      fontFamily: fontFamily.value,
      use24h: use24h.value,
      showSeconds: showSeconds.value,
      showDate: showDate.value
    }))
  } catch (e) { /* 无痕模式写不进去就算了 */ }
}

watch([fontSize, fontFamily, use24h, showSeconds, showDate], saveSettings)

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen && document.documentElement.requestFullscreen()
  } else if (document.exitFullscreen) {
    document.exitFullscreen()
  }
}

function toggleImmersive() {
  immersive.value = !immersive.value
}

onMounted(() => {
  loadSettings()
  timer = setInterval(() => { now.value = new Date() }, 1000)
})

onBeforeUnmount(() => clearInterval(timer))
</script>

<style>
html, body, #app { margin: 0; }
.clock-app {
  background: rgb(var(--v-theme-background)) !important;
  color: rgb(var(--v-theme-on-background));
  min-height: 100vh;
  font-family: 'Roboto', 'HarmonyOS Sans SC', sans-serif;
}
.page-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  transition: transform .28s cubic-bezier(.4, 0, .2, 1), opacity .2s;
}
.page-bar.bar-hidden {
  transform: translateY(-100%);
  opacity: 0;
  pointer-events: none;
}
.clock-main {
  padding: 0 !important;
  min-height: calc(100vh - 64px);
  display: flex !important;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
}
.stage {
  text-align: center;
  padding: 24px;
  max-width: 100%;
}
.stage-date {
  font-size: clamp(16px, 2.2vw, 24px);
  letter-spacing: .06em;
  color: rgba(var(--v-theme-on-surface), .55);
  margin-bottom: 12px;
}
.stage-time {
  color: rgb(var(--v-theme-primary));
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: .01em;
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
  text-shadow: 0 2px 24px rgba(var(--v-theme-primary), .12);
}
.stage-hint {
  margin-top: 28px;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), .38);
  transition: opacity .25s;
}
.hint-hidden {
  opacity: 0;
}
.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 20px;
}
.drawer-body {
  padding: 8px 20px 24px;
}
.field {
  margin-bottom: 20px;
}
.field-label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), .6);
  margin-bottom: 6px;
}
.field-value {
  font-variant-numeric: tabular-nums;
}
@media (max-width: 640px) {
  .clock-main { min-height: calc(100vh - 64px); }
  .stage { padding: 16px; }
}
</style>
