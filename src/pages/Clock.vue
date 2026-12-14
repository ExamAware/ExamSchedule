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
      <div ref="stageEl" class="stage">
        <div v-if="showDate" class="stage-date">{{ dateText }}</div>

        <ClockAnalog
          v-if="mode === 'analog'"
          :now="now"
          :size="analogSize"
          :color="renderColor"
          :show-seconds="showSeconds"
          :show-tick-labels="showTickLabels"
        />
        <div v-else ref="timeEl" class="stage-time" :style="timeStyle">{{ timeText }}</div>

        <div class="stage-hint" :class="{ 'hint-hidden': immersive }">
          点一下隐藏顶栏，方便投屏
        </div>
      </div>
    </v-main>

    <v-navigation-drawer v-model="drawer" location="right" temporary :width="330">
      <div class="drawer-head">
        <span class="text-title-large">显示</span>
        <v-btn icon variant="text" size="small" aria-label="关闭" @click="drawer = false">
          <v-icon :icon="mdiClose" size="20" />
        </v-btn>
      </div>

      <div class="drawer-body">
        <div class="field">
          <div class="field-label"><span>时钟样式</span></div>
          <div class="mode-group">
            <v-btn
              rounded="pill"
              :variant="mode === 'digital' ? 'flat' : 'outlined'"
              :color="mode === 'digital' ? 'primary' : undefined"
              @click="mode = 'digital'"
            >
              数字
            </v-btn>
            <v-btn
              rounded="pill"
              :variant="mode === 'analog' ? 'flat' : 'outlined'"
              :color="mode === 'analog' ? 'primary' : undefined"
              @click="mode = 'analog'"
            >
              模拟
            </v-btn>
          </div>
        </div>

        <div class="field">
          <div class="field-label"><span>{{ mode === 'analog' ? '表盘大小' : '字号' }}</span></div>
          <div class="size-row">
            <v-slider
              v-model="fontSize"
              :min="60"
              :max="mode === 'analog' ? 600 : 400"
              :step="10"
              color="primary"
              hide-details
              class="flex-1"
            />
            <v-text-field
              v-model.number="fontSize"
              type="number"
              :min="40"
              :max="2000"
              suffix="px"
              density="compact"
              variant="outlined"
              hide-details
              hide-spin-buttons
              class="size-input"
            />
          </div>
        </div>

        <div v-if="mode === 'digital'" class="field">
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

        <div class="field">
          <div class="field-label">
            <span>颜色</span>
            <span class="field-value">{{ colorLabel }}</span>
          </div>
          <div class="swatches">
            <button
              v-for="c in colors"
              :key="c.value"
              class="swatch"
              :class="{ active: clockColor === c.value }"
              :style="{ background: swatchColor(c) }"
              :title="swatchName(c)"
              :aria-label="swatchName(c)"
              @click="clockColor = c.value"
            />
          </div>
          <v-color-input
            :model-value="clockColor === 'default' ? themePrimary : clockColor"
            mode="hex"
            :modes="['hex', 'rgb', 'hsl']"
            variant="outlined"
            density="comfortable"
            hide-details
            label="自定义颜色"
            class="mt-3"
            @update:model-value="clockColor = $event"
          />
        </div>

        <v-divider class="my-3" />

        <v-switch
          v-if="mode === 'digital'"
          v-model="use24h"
          label="24 小时制"
          color="primary"
          hide-details
          class="mb-2"
        />
        <v-switch
          v-else
          v-model="showTickLabels"
          label="显示时间刻度"
          color="primary"
          hide-details
          class="mb-2"
        />
        <v-switch v-model="showSeconds" label="显示秒" color="primary" hide-details class="mb-2" />
        <v-switch v-model="showDate" label="显示日期" color="primary" hide-details />
      </div>
    </v-navigation-drawer>
  </v-app>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useDisplay, useTheme } from 'vuetify'
import ClockAnalog from '../components/ClockAnalog.vue'
import { ensureContrast } from '../lib/color.js'
import { mdiArrowLeft, mdiClose, mdiFullscreen, mdiTuneVariant } from '../lib/icons.js'

const STORAGE_KEY = 'clockSettings'

const fonts = [
  { title: '系统默认', value: 'system-ui, "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif' },
  { title: '数位管 DSEG', value: '"DSEG7", "Roboto Mono", monospace' },
  { title: '等宽数字', value: '"Roboto Mono", Consolas, "Courier New", monospace' },
  { title: '衬线', value: 'Georgia, "Songti SC", "SimSun", serif' },
  { title: '圆体', value: '"PingFang SC", "HarmonyOS Sans SC", sans-serif' }
]

const colors = [
  { name: '默认', value: 'default' },
  { name: '高对比', value: '#FFFFFF' },
  { name: '暖白', value: '#FFE9C7' },
  { name: '绿', value: '#7BE38A' },
  { name: '橙', value: '#FFB74D' },
  { name: '红', value: '#FF6B6B' },
  { name: '青', value: '#4DD0E1' },
  { name: '紫', value: '#B39DDB' }
]

const colorSwatches = [
  ['#90CAF9', '#FFFFFF', '#FFE9C7', '#7BE38A'],
  ['#FFB74D', '#FF6B6B', '#4DD0E1', '#B39DDB']
]

const { smAndDown } = useDisplay()
const theme = useTheme()

const drawer = ref(false)
const immersive = ref(false)
const mode = ref('digital')
const fontSize = ref(180)
const fontFamily = ref(fonts[0].value)
const clockColor = ref('default')
const use24h = ref(true)
const showSeconds = ref(true)
const showDate = ref(true)
const showTickLabels = ref(true)

const stageEl = ref(null)
const timeEl = ref(null)
const scale = ref(1)

const now = ref(new Date())
let timer = null

const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const pad = (n) => (n < 10 ? '0' + n : '' + n)

const timeText = computed(() => {
  const d = now.value
  let h = d.getHours()
  let suffix = ''
  if (!use24h.value) {
    suffix = h < 12 ? ' AM' : ' PM'
    h = h % 12 || 12
  }
  const base = (use24h.value ? pad(h) : String(h)) + ':' + pad(d.getMinutes())
  return showSeconds.value ? base + ':' + pad(d.getSeconds()) + suffix : base + suffix
})

const dateText = computed(() => {
  const d = now.value
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 ${weekdays[d.getDay()]}`
})

const isDark = computed(() => theme.global.current.value.dark)
const themePrimary = computed(() => theme.global.current.value.colors.primary || '#1976D2')

// 「默认」跟随主题主色，其余是用户自选
const baseColor = computed(() => (clockColor.value === 'default' ? themePrimary.value : clockColor.value))
// 在另一种主题下可能看不见，渲染前按背景调一次对比度
const renderColor = computed(() => ensureContrast(baseColor.value, isDark.value))

function swatchBase(c) {
  return c.value === 'default' ? themePrimary.value : c.value
}

function swatchColor(c) {
  return ensureContrast(swatchBase(c), isDark.value)
}

function swatchName(c) {
  if (c.value === 'default') return '默认（跟随主题色）'
  if (c.value === '#FFFFFF') return isDark.value ? '白' : '黑'
  return c.name
}

const colorLabel = computed(() => {
  if (clockColor.value === 'default') return '跟随主题色'
  return clockColor.value
})

// 数字时钟：字号由滑块决定，超出容器时整体等比缩小，不换行也不裁切
const timeStyle = computed(() => ({
  fontSize: (fontSize.value * scale.value) + 'px',
  fontFamily: fontFamily.value,
  color: renderColor.value
}))

// 模拟表盘：直径跟随同一滑块
const analogSize = computed(() => Math.round(fontSize.value * 2.4))

function fit() {
  if (mode.value !== 'digital') return
  const stage = stageEl.value
  const el = timeEl.value
  if (!stage || !el) return
  scale.value = 1
  nextTick(() => {
    const avail = stage.clientWidth - 32
    const w = el.scrollWidth
    scale.value = w > avail && w > 0 ? Math.max(0.2, avail / w) : 1
  })
}

let ro = null
function observe() {
  if (!stageEl.value || typeof ResizeObserver === 'undefined') return
  ro = new ResizeObserver(() => fit())
  ro.observe(stageEl.value)
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const s = JSON.parse(raw)
    if (s.mode === 'digital' || s.mode === 'analog') mode.value = s.mode
    if (typeof s.fontSize === 'number') fontSize.value = s.fontSize
    if (s.fontFamily) fontFamily.value = s.fontFamily
    if (s.color) clockColor.value = s.color
    if (typeof s.use24h === 'boolean') use24h.value = s.use24h
    if (typeof s.showSeconds === 'boolean') showSeconds.value = s.showSeconds
    if (typeof s.showDate === 'boolean') showDate.value = s.showDate
    if (typeof s.showTickLabels === 'boolean') showTickLabels.value = s.showTickLabels
  } catch (e) { /* 忽略损坏的设置 */ }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      mode: mode.value,
      fontSize: fontSize.value,
      fontFamily: fontFamily.value,
      color: renderColor.value,
      use24h: use24h.value,
      showSeconds: showSeconds.value,
      showDate: showDate.value,
      showTickLabels: showTickLabels.value
    }))
  } catch (e) { /* 无痕模式写不进去 */ }
}

watch([mode, fontSize, fontFamily, clockColor, use24h, showSeconds, showDate, showTickLabels], () => {
  saveSettings()
  fit()
})
watch(timeText, () => fit())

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
  observe()
  fit()
  timer = setInterval(() => { now.value = new Date() }, 1000)
})

onBeforeUnmount(() => {
  clearInterval(timer)
  if (ro) ro.disconnect()
})
</script>

<style>
@font-face {
  font-family: 'DSEG7';
  src: url('../assets/fonts/DSEG7Classic-Regular.woff2') format('woff2');
  font-display: swap;
}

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
  width: 100%;
  text-align: center;
  padding: 24px;
  overflow: hidden;
}
.stage-date {
  font-size: clamp(16px, 2.2vw, 24px);
  letter-spacing: .06em;
  color: rgba(var(--v-theme-on-surface), .55);
  margin-bottom: 12px;
}
.stage-time {
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: .01em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transition: color .2s;
}
.stage-hint {
  margin-top: 28px;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), .38);
  transition: opacity .25s;
}
.hint-hidden { opacity: 0; }

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 20px;
}
.drawer-body { padding: 8px 20px 24px; }
.field { margin-bottom: 20px; }
.mode-group {
  display: flex;
  gap: 12px;
}
.mode-group .v-btn {
  flex: 1;
  height: 44px;
}
.size-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.size-input {
  max-width: 118px;
  flex: 0 0 auto;
}
.field-label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), .6);
  margin-bottom: 6px;
}
.field-value { font-variant-numeric: tabular-nums; }

.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  box-shadow: 0 0 0 1px rgba(var(--v-theme-on-surface), .18);
  cursor: pointer;
  padding: 0;
  transition: transform .16s;
}
.swatch:hover { transform: scale(1.1); }
.swatch.active {
  border-color: rgb(var(--v-theme-on-surface));
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), .3);
}

@media (max-width: 640px) {
  .stage { padding: 16px; }
  .drawer-body { padding: 8px 16px 24px; }
}
</style>
