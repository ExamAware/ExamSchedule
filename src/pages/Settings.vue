<template>
  <v-app>
    <v-app-bar flat color="surface" class="app-bar" height="64">
      <v-btn icon variant="text" aria-label="返回首页" href="../">
        <v-icon :icon="mdiArrowLeft" />
      </v-btn>
      <v-toolbar-title class="text-title-large">设置</v-toolbar-title>
    </v-app-bar>

    <v-main>
      <v-container class="py-5 settings-container">
        <v-card class="mb-4">
          <v-card-item>
            <v-card-title class="text-title-medium">亮暗模式</v-card-title>
            <v-card-subtitle class="text-body-medium pt-1">
              影响全站页面，包括考试看板。
            </v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <div class="mode-group">
              <v-btn
                v-for="m in modes"
                :key="m.value"
                rounded="pill"
                size="large"
                :variant="mode === m.value ? 'flat' : 'outlined'"
                :color="mode === m.value ? 'primary' : undefined"
                @click="mode = m.value"
              >
                {{ m.label }}
              </v-btn>
            </div>
          </v-card-text>
        </v-card>

        <v-card class="mb-4">
          <v-card-item>
            <v-card-title class="text-title-medium">主色</v-card-title>
            <v-card-subtitle class="text-body-medium pt-1">
              按钮、聚焦边框、选中状态的强调色。
            </v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <div class="swatches">
              <button
                v-for="c in presets"
                :key="c.value"
                class="swatch"
                :class="{ active: primary.toLowerCase() === c.value.toLowerCase() }"
                :style="{ background: c.value }"
                :aria-label="c.name"
                :title="c.name"
                @click="pick(c.value)"
              />
            </div>

            <div class="d-flex align-center ga-3 mt-4 flex-wrap">
              <v-color-input
                v-model="primary"
                mode="hex"
                :modes="['hex', 'rgb', 'hsl']"
                variant="outlined"
                density="comfortable"
                hide-details
                label="自定义主色"
                style="max-width: 240px"
                @update:model-value="onCustomColor"
              />
              <v-btn variant="text" @click="resetColor">恢复默认</v-btn>
            </div>
          </v-card-text>
        </v-card>

        <v-card class="mb-4">
          <v-card-item>
            <v-card-title class="text-title-medium">考试看板</v-card-title>
            <v-card-subtitle class="text-body-medium pt-1">
              这些值按浏览器保存，只影响本机看板。
            </v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <v-text-field
              v-model.number="board.offset"
              type="number"
              label="时间偏移（秒）"
              hint="屏幕时间与标准时间不一致时用来校正"
              persistent-hint
              class="mb-4"
            />
            <v-text-field v-model="board.room" label="考场号" class="mb-2" />

            <div class="slider-row">
              <span>页面缩放</span>
              <span>{{ Math.round(board.zoom * 100) }}%</span>
            </div>
            <v-slider
              v-model="board.zoom"
              :min="0.6"
              :max="1.6"
              :step="0.05"
              color="primary"
              hide-details
              @end="saveBoard"
            />
          </v-card-text>
        </v-card>

        <v-card v-if="isDev">
          <v-card-item>
            <v-card-title class="text-title-medium">预览</v-card-title>
          </v-card-item>
          <v-card-text>
            <div class="d-flex flex-wrap ga-3 align-center">
              <v-btn variant="flat" color="primary">主要按钮</v-btn>
              <v-btn variant="tonal">次要按钮</v-btn>
              <v-btn variant="outlined">描边按钮</v-btn>
              <v-chip color="primary" variant="tonal">标签</v-chip>
              <div class="preview-field">
                <v-text-field label="输入框" model-value="2026-06-07 08:30" hide-details />
              </div>
            </div>
          </v-card-text>
        </v-card>

        <p class="text-body-small text-medium-emphasis mt-4">
          设置保存在这个浏览器里。其他已打开的页面刷新后生效。
        </p>
      </v-container>
    </v-main>


    <div class="alert-fixed">
      <v-alert
        v-model="alertShow"
        :timeout="3200"
        timer="bottom"
        title="已完成"
        :text="alertText"
        type="success"
        variant="flat"
        closable
        class="alert-box"
      />
    </div>
  </v-app>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { useTheme } from 'vuetify'
import { PRESET_COLORS, loadTheme, saveTheme, clearTheme, systemPrefersDark, lighten } from '../lib/siteTheme.js'
import { mdiArrowLeft } from '../lib/icons.js'

const theme = useTheme()
const presets = PRESET_COLORS

const saved = loadTheme()
const swatchRows = PRESET_COLORS.reduce((rows, c, i) => {
  const r = Math.floor(i / 4)
  rows[r] = rows[r] || []
  rows[r].push(c.value)
  return rows
}, [])

const modes = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' }
]
const mode = ref(saved.mode || 'system')
const primary = ref(saved.primary || '#1976D2')
const { DEV: isDev } = import.meta.env

const BOARD_KEY = 'examBoardSettings'
const board = reactive({ offset: 0, room: '', zoom: 1 })

const alertShow = ref(false)
const alertText = ref('')

function isDark() {
  if (mode.value === 'dark') return true
  if (mode.value === 'light') return false
  return systemPrefersDark()
}

function apply() {
  const dark = isDark()
  const p = primary.value
  // 直接改当前主题的颜色对象，Vuetify 会重算 CSS 变量
  const lightTheme = theme.themes.value.esLight
  const darkTheme = theme.themes.value.esDark
  lightTheme.colors.primary = p
  lightTheme.colors['primary-darken-1'] = p
  darkTheme.colors.primary = lighten(p, 0.42)
  darkTheme.colors['primary-darken-1'] = p
  theme.global.name.value = dark ? 'esDark' : 'esLight'
}

function loadBoard() {
  try {
    const raw = localStorage.getItem(BOARD_KEY)
    if (!raw) return
    const saved = JSON.parse(raw)
    if (typeof saved.offset === 'number') board.offset = saved.offset
    if (typeof saved.room === 'string') board.room = saved.room
    if (typeof saved.zoom === 'number') board.zoom = saved.zoom
  } catch (e) { /* 忽略 */ }
}

function saveBoard() {
  try {
    const raw = localStorage.getItem(BOARD_KEY)
    const saved = raw ? JSON.parse(raw) : {}
    localStorage.setItem(BOARD_KEY, JSON.stringify({ ...saved, ...board }))
  } catch (e) { /* 忽略 */ }
  notify('看板设置已保存')
}

function applyBoard() {
  loadBoard()
}

watch(() => [board.offset, board.room], saveBoard)

function notify(text) {
  alertText.value = text
  alertShow.value = true
}

function pick(value) {
  primary.value = value
  saveTheme({ primary: value })
  apply()
}

function onCustomColor(value) {
  if (/^#[0-9a-f]{6}$/i.test(String(value))) {
    saveTheme({ primary: value })
    apply()
  }
}

function resetColor() {
  clearTheme()
  primary.value = '#1976D2'
  mode.value = 'system'
  apply()
  notify('已恢复默认外观')
}

watch(mode, (v) => {
  saveTheme({ mode: v })
  apply()
})

applyBoard()

apply()

// TEMP 验证即时生效，验证完删除
setTimeout(() => {
  if (new URLSearchParams(location.search).get('probe') === '1') pick('#C62828')
}, 900)
</script>

<style scoped>
.app-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.settings-container {
  max-width: 760px;
}
.settings-container :deep(.v-card-subtitle) {
  white-space: normal;
  overflow: visible;
  line-height: 1.5;
}
.alert-fixed {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 100;
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
}
.alert-box {
  pointer-events: auto;
  border-radius: 12px !important;
}
.mode-group {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.slider-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
.preview-field {
  width: 220px;
  flex: 0 0 auto;
}
.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.swatch {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
  transition: transform .16s, box-shadow .16s;
  box-shadow: 0 0 0 1px rgba(var(--v-theme-on-surface), 0.12);
}
.swatch:hover {
  transform: scale(1.08);
}
.swatch.active {
  border-color: rgb(var(--v-theme-on-surface));
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.24);
}
</style>
