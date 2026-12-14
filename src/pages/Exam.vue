<template>
  <v-app class="es-app" :class="isDark ? 'theme-dark' : 'theme-light'">
    <v-app-bar flat height="64" class="es-bar">
      <v-btn icon variant="text" aria-label="返回首页" @click="goHome">
        <v-icon :icon="mdiArrowLeft" />
      </v-btn>
      <div class="es-bar-spacer" />

      <v-btn icon variant="text" aria-label="全屏" @click="toggleFullscreen">
        <v-icon :icon="mdiFullscreen" />
      </v-btn>
    </v-app-bar>

    <v-main class="es-main">
    <div class="container">
      <h1 id="examName">
        {{ config.examName || '考试安排' }}
        <span id="room">{{ roomText }}</span>
      </h1>
      <p id="message">{{ config.message }}</p>

      <div class="content">
        <div class="left-column">
          <v-card class="es-clock-card" variant="flat">
            <div id="current-time">{{ clockText }}</div>
          </v-card>

          <v-card class="es-info-card mt-6" variant="flat">
            <div id="current-subject">{{ state.subject }}</div>
            <div id="exam-timing">{{ state.timing }}</div>
            <div
              v-if="state.remaining"
              id="remaining-time"
              :style="{ color: state.remainingColor, fontWeight: state.remainingBold ? 'bold' : 'normal' }"
            >{{ state.remaining }}</div>
            <div v-if="state.status" id="status" :style="{ color: state.statusColor }">{{ state.status }}</div>
          </v-card>
        </div>

        <div class="right-column">
          <v-card variant="flat" class="es-table-card">
          <v-table class="es-table">
            <thead>
              <tr>
                <th>时间</th>
                <th>科目</th>
                <th>开始</th>
                <th>结束</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="group in groups" :key="group.date + group.slot">
                <template v-for="(item, gi) in group.items" :key="item.name + item.start">
                  <tr v-for="(subject, si) in item.subjects" :key="subject + si">
                    <td v-if="gi === 0 && si === 0" :rowspan="group.rowspan" class="es-date-cell">
                      {{ group.date }}<br>{{ group.slot }}
                    </td>
                    <td>{{ subject }}</td>
                    <td v-if="si === 0" :rowspan="item.subjects.length">{{ hhmm(item.startAt) }}</td>
                    <td v-if="si === 0" :rowspan="item.subjects.length">{{ hhmm(item.endAt) }}</td>
                    <td v-if="si === 0" :rowspan="item.subjects.length">
                      <span class="exam-status-tag" :class="'exam-status-' + item.status">{{ item.status }}</span>
                    </td>
                  </tr>
                </template>
              </template>
            </tbody>
          </v-table>
          </v-card>
        </div>
      </div>
    </div>
    </v-main>

    <div class="es-alert-host">
      <v-alert
        v-model="alert.show"
        :timeout="4000"
        timer="bottom"
        :title="alert.title"
        :text="alert.text"
        :type="alert.type"
        variant="flat"
        closable
        class="es-alert"
      />
    </div>
  </v-app>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { loadConfig, computeState, groupByDate } from '../lib/examData.js'
import { buildTriggers, dueTriggers, normalizeReminders } from '../lib/reminders.js'
import { loadManifest, preload, playAudio, stopAudio as stopAudioPlay } from '../lib/audio.js'
import { resolveThemeOptions } from '../lib/siteTheme.js'
import { mdiArrowLeft, mdiFullscreen } from '../lib/icons.js'

const SETTINGS_KEY = 'examBoardSettings'
const REMINDER_KEY = 'examBoardReminders'

const config = reactive({ examName: '', message: '', examInfos: [], examReminders: [] })
// 只读：这些值统一在「设置」页里改
const settings = reactive({ offset: 0, room: '', zoom: 1 })

const now = ref(new Date())
const alert = reactive({ show: false, type: 'info', title: '提示', text: '' })

let timer = null
let fired = new Set()
let triggers = []
let reminderEnabled = true
let reminders = []

const clock = computed(() => new Date(now.value.getTime() + Number(settings.offset || 0) * 1000))
const clockText = computed(() => clock.value.toLocaleTimeString('zh-CN', { hour12: false }))
const state = computed(() => computeState(config.examInfos, clock.value))
const groups = computed(() => groupByDate(config.examInfos, clock.value))
const roomText = computed(() => settings.room || '')
const isDark = computed(() => resolveThemeOptions(window.location.search).dark)

const ALERT_TITLE = { info: '提示', success: '已完成', warning: '注意', error: '出错了' }

function hhmm(d) {
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

function toast(text, kind = 'info') {
  const type = ['info', 'success', 'warning', 'error'].includes(kind) ? kind : 'info'
  alert.type = type
  alert.title = ALERT_TITLE[type]
  alert.text = text
  alert.show = true
}

function goHome() { window.location.href = '../' }

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen && document.documentElement.requestFullscreen()
  } else if (document.exitFullscreen) {
    document.exitFullscreen()
  }
}

/* 主题与缩放沿用设置页里保存的值 */
function applyTheme() {
  const dark = isDark.value
  document.documentElement.classList.toggle('theme-dark', dark)
  document.documentElement.classList.toggle('theme-light', !dark)

  const id = 'es-theme-link'
  let link = document.getElementById(id)
  if (!link) {
    link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    document.head.appendChild(link)
  }
  const prefix = /\/exam\/(index\.html)?$/.test(window.location.pathname) ? './' : '../exam/'
  const url = `${prefix}Styles/ealg/${dark ? 'dark' : 'light'}.css`
  if (link.getAttribute('href') !== url) link.setAttribute('href', url)
  applyZoom()
}

function applyZoom() {
  const el = document.querySelector('.container')
  if (el) el.style.zoom = settings.zoom
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      if (typeof saved.offset === 'number') settings.offset = saved.offset
      if (typeof saved.room === 'string') settings.room = saved.room
      if (typeof saved.zoom === 'number') settings.zoom = saved.zoom
    }
  } catch (e) { /* 忽略 */ }
}

function loadReminders() {
  try {
    const raw = localStorage.getItem(REMINDER_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      reminderEnabled = saved.enabled !== false
      reminders = normalizeReminders(saved.list)
      return
    }
  } catch (e) { /* 忽略 */ }
  reminders = normalizeReminders(config.examReminders)
}

function rebuildTriggers() {
  fired = new Set()
  triggers = reminderEnabled ? buildTriggers(reminders, config.examInfos) : []
  preload(reminders)
}

function checkReminders(t) {
  if (!reminderEnabled || !triggers.length) return
  const due = dueTriggers(triggers, fired, t.getTime())
  for (const d of due) {
    fired.add(d.key)
    playAudio(d.audio)
  }
}

function onVisible() {
  if (document.visibilityState === 'visible') now.value = new Date()
}

onMounted(async () => {
  loadSettings()
  applyTheme()

  try {
    await loadManifest()
  } catch (e) { /* 没有音频清单也能用 */ }

  try {
    const { data } = await loadConfig(window.location.search, window.location.href)
    Object.assign(config, {
      examName: data.examName || '',
      message: data.message || '',
      examInfos: Array.isArray(data.examInfos) ? data.examInfos : [],
      examReminders: data.examReminders || []
    })
  } catch (e) {
    toast('考试数据加载失败：' + e.message, 'error')
  }

  loadReminders()
  rebuildTriggers()

  timer = setInterval(() => {
    now.value = new Date()
    // 提醒判定同样使用校正后的时间，偏移对时钟、状态、表格、提醒一致生效
    checkReminders(clock.value)
  }, 1000)

  document.addEventListener('visibilitychange', onVisible)
})

onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', onVisible)
  stopAudioPlay()
})
</script>

<style>
html, body { margin: 0; padding: 0; }

/* 提示浮层：位于右上，层级高于弹窗 */
.es-alert-host {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 3000;
  width: min(420px, calc(100vw - 32px));
  pointer-events: none;
}
.es-alert {
  pointer-events: auto;
  border-radius: 12px !important;
}

/* ealg 主题表里 .container 是给旧按钮组留白的，这里腾出 app bar 的高度 */
html.theme-dark {
  --es-bg: #121212;
  --es-card: #212121;
  --es-card-2: #404040;
  --es-text: #E6E1E5;
  --es-text-dim: #B9B4BD;
  --es-line: #555555;
  --es-accent: #D0BCFF;
  --es-accent-solid: #6750A4;
}
html.theme-light {
  --es-bg: #FAF9FC;
  --es-card: #FFFFFF;
  --es-card-2: #EFEDF2;
  --es-text: #1C1B1F;
  --es-text-dim: #5A5560;
  --es-line: #D6D2DC;
  --es-accent: #6750A4;
  --es-accent-solid: #6750A4;
}
.es-app {
  background: var(--es-bg, #121212) !important;
  color: var(--es-text, #E6E1E5);
}
.es-bar {
  background: var(--es-bg) !important;
}

/* 左列两张卡：底色与圆角沿用原来 .clock-section / .info-section 的观感 */
.es-clock-card,
.es-info-card {
  background: var(--es-card, #212121) !important;
  border-radius: 20px !important;
  padding: 12px 20px;
}
.es-clock-card :deep(.v-card-text),
.es-info-card :deep(.v-card-text) {
  padding: 0;
}
.es-clock-card #current-time {
  margin: 0;
}
.es-info-card #current-subject,
.es-info-card #exam-timing,
.es-info-card #remaining-time,
.es-info-card #status {
  margin: 4px 0;
}
.es-info-card #current-subject,
.es-info-card #remaining-time,
.es-info-card #status {
  font-size: 2.4rem;
}
.es-info-card #exam-timing {
  font-size: 2rem;
}
.es-info-card #current-subject:first-child {
  margin-top: 0;
}

/* 试卷面板仍是右下浮动，换成卡片后补齐外形 */
.paper-count-container {
  background: var(--es-card-2) !important;
  border-radius: 20px !important;
  border: 2px solid var(--es-line);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
  padding: 20px 24px !important;
}

/* ——— 让 Vuetify 组件沿用原来那套配色 ——— */

/* 顶栏：底色与页面一致，图标按钮用原按钮组的深灰 */
.es-bar :deep(.v-btn) {
  color: var(--es-text);
}
.es-bar :deep(.v-btn:hover) {
  background: rgba(255, 255, 255, 0.08);
}

/* 弹窗：对应原来的 .settings-panel */
.es-dialog {
  background: var(--es-card, #212121) !important;
  border-radius: 20px !important;
  color: var(--es-text);
}
.es-dialog .v-card-title,
.es-dialog .v-card-subtitle,
.es-dialog .v-card-text {
  color: var(--es-text);
}
.es-dialog .v-card-subtitle {
  color: var(--es-text-dim);
}

/* 输入框：原设置面板里是 #404040 的圆角控件 */
.es-dialog :deep(.v-field) {
  background: var(--es-card-2);
  border-radius: 12px;
  color: var(--es-text);
  box-shadow: none;
}
.es-dialog :deep(.v-field__outline) {
  display: none;
}
.es-dialog :deep(.v-field__input),
.es-dialog :deep(.v-label),
.es-dialog :deep(.v-select__selection) {
  color: var(--es-text);
  opacity: 1;
}
.es-dialog :deep(.v-field__input::placeholder) {
  color: #9E9A9F;
}
.es-dialog :deep(.v-messages) {
  color: #9E9A9F;
}

/* 按钮：原来的 #404040 pill */
.es-dialog :deep(.v-btn) {
  border-radius: 20px;
  text-transform: none;
}
.es-dialog :deep(.v-btn--variant-flat) {
  background: var(--es-card-2);
  color: var(--es-text);
}
.es-dialog :deep(.v-btn--variant-flat.bg-primary) {
  background: var(--es-accent-solid) !important;
  color: #FFFFFF !important;
}
.es-dialog :deep(.v-btn--variant-tonal) {
  background: var(--es-card-2);
  color: var(--es-text);
}
.es-dialog :deep(.v-btn--variant-text) {
  color: var(--es-accent);
}

/* 开关与滑块用 MD3 主色 */
.es-dialog :deep(.v-switch .v-switch__track) {
  opacity: 1;
}
.es-main {
  padding: 0 !important;
}
.es-bar {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-family: 'Roboto', 'HarmonyOS Sans SC', sans-serif;
}
.es-bar-spacer {
  flex: 1 1 auto;
}

/* 表格：结构与组件换成 v-table，视觉照搬 ealg 里的 table */
.es-main .container {
  overflow-x: auto;
}

/* 尺寸照搬 ealg 主题：容器 24 / 90%，卡片 24 / 圆角 14，字号沿用原值 */
.es-main .container {
  /* 顶部额外让开 64px 的 app bar，其余与原版一致 */
  padding: 88px 24px 24px !important;
  max-width: 95% !important;
}
.es-main h1 {
  font-size: 3.5rem !important;
  margin: 0 0 16px !important;
}
.es-main #message {
  font-size: 1.8rem !important;
  margin: 0 0 24px !important;
}
.es-main .content {
  gap: 24px !important;
}
/* 与旧版一致：两列各占一半，min-width 0 防止被内容撑开 */
.es-main .left-column,
.es-main .right-column {
  width: 50%;
  min-width: 0;
}

/* 左列两张卡与右列表格卡：原版 .clock-section/.info-section/.right-column 的样子 */
.es-clock-card,
.es-info-card {
  background: var(--es-card, #212121) !important;
  border-radius: 14px !important;
  padding: 24px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}
.es-info-card #current-subject,
.es-info-card #exam-timing,
.es-info-card #remaining-time,
.es-info-card #status {
  font-size: 3rem;
  margin: 16px 0;
}
.es-info-card #current-subject:first-child {
  margin-top: 0;
}

.es-table-card {
  background: var(--es-card, #212121) !important;
  border-radius: 14px !important;
  padding: 24px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.es-table {
  margin-top: 0;
  border-radius: 14px;
  min-width: 0;
  background: var(--es-card, #212121) !important;
  border-radius: 14px;
  overflow: hidden;
}
.es-table :deep(th) {
  font-size: 1.6rem;
  font-weight: 400;
  color: var(--es-text);
  text-align: center;
  height: 40px !important;
  padding: 0 6px !important;
  border-bottom: 1px solid #555555;
}
.es-table :deep(td) {
  font-size: 1.8rem;
  text-align: center;
  height: 34px !important;
  padding: 0 6px !important;
  border-bottom: 1px solid var(--es-line);
  color: var(--es-text);
}
/* v-table 自身给单元格写死了高度，这里一并覆盖 */
.es-table :deep(.v-table__wrapper > table > tbody > tr > td) {
  height: 34px !important;
  padding: 0 6px !important;
}
.es-table :deep(.v-table__wrapper > table > thead > tr > th) {
  height: 40px !important;
}
.es-table :deep(tbody tr:hover) {
  background-color: #555555 !important;
}
.es-date-cell {
  white-space: nowrap;
  line-height: 1.35;
}

/* 试卷面板里的计数按钮 */
.es-main .count-btn {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0 2px;
  line-height: 0;
}
.es-main .count-control {
  display: flex;
  align-items: center;
  gap: 6px;
}
.es-main .count-control input {
  width: 72px;
  text-align: center;
  font: inherit;
  color: inherit;
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  padding: 4px 8px;
}
.es-main .count-btn-group {
  display: flex;
  flex-direction: column;
}

.es-slider-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.es-reminder-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.es-reminder-cond { max-width: 190px; flex: 0 0 190px; }
.es-reminder-time { max-width: 120px; flex: 0 0 120px; }
.es-reminder-time-wide { max-width: 210px; flex: 0 0 210px; }
.es-reminder-audio { flex: 1 1 auto; min-width: 120px; }

@media (max-width: 960px) {
  .es-reminder-row { flex-wrap: wrap; }
  .es-reminder-cond, .es-reminder-time, .es-reminder-time-wide { flex: 1 1 100%; max-width: none; }
}
</style>
