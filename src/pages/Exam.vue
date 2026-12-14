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
      <v-btn icon variant="text" aria-label="提醒设置" @click="reminderOpen = true">
        <v-icon :icon="mdiBellOutline" />
      </v-btn>
      <v-btn icon variant="text" aria-label="显示设置" @click="settingsOpen = true">
        <v-icon :icon="mdiTuneVariant" />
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
        </div>
      </div>
    </div>
    </v-main>

    <!-- 试卷张数：沿用原来的右下角浮动面板 -->
    <v-card v-if="state.showPaper" class="paper-count-container" variant="flat">
      <div class="paper-input-group">
        <label>试卷:</label>
        <div class="count-control">
          <div class="count-btn-group">
            <button class="count-btn" aria-label="减少" @click="bumpPaper('paperCount', -1)">
              <v-icon :icon="mdiMinus" size="20" />
            </button>
            <button class="count-btn" aria-label="增加" @click="bumpPaper('paperCount', 1)">
              <v-icon :icon="mdiPlus" size="20" />
            </button>
          </div>
          <input type="number" min="0" :value="paper.paperCount" @change="onPaperInput('paperCount', $event)" />
        </div>
        <span>张</span>
      </div>
      <div class="paper-input-group">
        <label>答题卡:</label>
        <div class="count-control">
          <div class="count-btn-group">
            <button class="count-btn" aria-label="减少" @click="bumpPaper('sheetCount', -1)">
              <v-icon :icon="mdiMinus" size="20" />
            </button>
            <button class="count-btn" aria-label="增加" @click="bumpPaper('sheetCount', 1)">
              <v-icon :icon="mdiPlus" size="20" />
            </button>
          </div>
          <input type="number" min="0" :value="paper.sheetCount" @change="onPaperInput('sheetCount', $event)" />
        </div>
        <span>张</span>
      </div>
    </v-card>

    <!-- 显示设置 -->
    <v-dialog v-model="settingsOpen" max-width="440">
      <v-card class="es-dialog">
        <v-card-item>
          <v-card-title class="text-title-large">显示设置</v-card-title>
        </v-card-item>
        <v-card-text>
          <v-text-field
            v-model.number="settings.offset"
            type="number"
            label="时间偏移（秒）"
            hint="屏幕时间与标准时间不一致时用来校正"
            persistent-hint
            class="mb-4"
          />
          <v-text-field v-model="settings.room" label="考场号" class="mb-2" />

          <div class="es-slider-row">
            <span class="es-slider-label">页面缩放</span>
            <span class="es-slider-value">{{ Math.round(settings.zoom * 100) }}%</span>
          </div>
          <v-slider v-model="settings.zoom" :min="0.6" :max="1.6" :step="0.05" color="primary" hide-details class="mb-4" />

          <v-switch v-model="settings.autoToggle" label="考试期间自动显示试卷信息" color="primary" hide-details />
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="settingsOpen = false">取消</v-btn>
          <v-btn variant="flat" color="primary" @click="saveSettings">保存</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- 提醒 -->
    <v-dialog v-model="reminderOpen" max-width="720" scrollable>
      <v-card class="es-dialog">
        <v-card-item>
          <v-card-title class="text-title-large">提醒</v-card-title>
          <v-card-subtitle class="pt-1">
            按考试时间自动播放指定音频。改动后需要保存才会生效。
          </v-card-subtitle>
        </v-card-item>
        <v-card-text>
          <v-switch v-model="reminderEnabled" label="启用提醒" color="primary" hide-details class="mb-4" />

          <div v-if="reminderEnabled">
            <div v-for="(r, i) in reminders" :key="i" class="es-reminder-row">
              <v-select
                v-model="r.condition"
                :items="conditionOptions"
                item-title="title"
                item-value="value"
                density="compact"
                variant="outlined"
                hide-details
                class="es-reminder-cond"
              />
              <v-text-field
                v-if="needsTime(r.condition)"
                v-model="r.time"
                type="number"
                suffix="分钟"
                density="compact"
                variant="outlined"
                hide-details
                hide-spin-buttons
                class="es-reminder-time"
              />
              <v-text-field
                v-else-if="r.condition === 'atTime'"
                v-model="r.time"
                type="datetime-local"
                density="compact"
                variant="outlined"
                hide-details
                class="es-reminder-time-wide"
              />
              <v-select
                v-model="r.audio"
                :items="audioList"
                density="compact"
                variant="outlined"
                hide-details
                class="es-reminder-audio"
                placeholder="选择音频"
              />
              <v-btn icon variant="text" size="small" aria-label="移除" @click="reminders.splice(i, 1)">
                <v-icon :icon="mdiClose" size="18" />
              </v-btn>
            </div>

            <div class="d-flex flex-wrap ga-2 mt-3">
              <v-btn variant="tonal" @click="addReminder">
                <v-icon :icon="mdiPlus" start />
                添加提醒
              </v-btn>
              <v-btn variant="text" @click="testAudio">试听</v-btn>
              <v-btn variant="text" @click="stopAudio">停止播放</v-btn>
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="reminderOpen = false">取消</v-btn>
          <v-btn variant="flat" color="primary" @click="saveReminders">保存</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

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
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { loadConfig, computeState, groupByDate, loadPaperInfo, savePaperInfo } from '../lib/examData.js'
import { resolveThemeOptions } from '../lib/siteTheme.js'
import { buildTriggers, dueTriggers, normalizeReminders, CONDITIONS } from '../lib/reminders.js'
import { loadManifest, audioNames, preload, playAudio, stopAudio as stopAudioPlay } from '../lib/audio.js'
import {
  mdiArrowLeft, mdiFullscreen, mdiBellOutline, mdiTuneVariant,
  mdiPlus, mdiMinus, mdiClose
} from '../lib/icons.js'

const SETTINGS_KEY = 'examBoardSettings'
const REMINDER_KEY = 'examBoardReminders'

const conditionOptions = CONDITIONS

const config = reactive({ examName: '', message: '', examInfos: [], examReminders: [] })
const settings = reactive({ offset: 0, room: '', zoom: 1, autoToggle: false })
const paper = reactive({ paperCount: 0, sheetCount: 0 })

const now = ref(new Date())
const settingsOpen = ref(false)
const reminderOpen = ref(false)
const reminderEnabled = ref(true)
const reminders = ref([])
const audioList = ref([])
const alert = reactive({ show: false, type: 'info', title: '提示', text: '' })

let timer = null
let fired = new Set()
let triggers = []

const clock = computed(() => new Date(now.value.getTime() + Number(settings.offset || 0) * 1000))
const clockText = computed(() => clock.value.toLocaleTimeString('zh-CN', { hour12: false }))
const state = computed(() => computeState(config.examInfos, clock.value))
const groups = computed(() => groupByDate(config.examInfos, clock.value))
const roomText = computed(() => settings.room || '')
// 亮暗完全由站点外观设置决定
const isDark = computed(() => resolveThemeOptions(window.location.search).dark)

function hhmm(d) {
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

const ALERT_TITLE = { info: '提示', success: '已完成', warning: '注意', error: '出错了' }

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

/* 试卷张数按场次分开存 */
function paperKey() {
  const c = state.value.current || state.value.next
  return c ? `${c.name}|${c.start}` : '__default__'
}

function loadPaper() {
  const all = loadPaperInfo()
  const hit = all[paperKey()] || {}
  paper.paperCount = Number(hit.paperCount) || 0
  paper.sheetCount = Number(hit.sheetCount) || 0
}

function bumpPaper(key, delta) {
  paper[key] = Math.max(0, (Number(paper[key]) || 0) + delta)
  persistPaper()
}

function onPaperInput(key, e) {
  paper[key] = Math.max(0, Number(e.target.value) || 0)
  persistPaper()
}

function persistPaper() {
  const all = loadPaperInfo()
  all[paperKey()] = { paperCount: paper.paperCount, sheetCount: paper.sheetCount }
  savePaperInfo(all)
}

/* 主题：沿用 ealg 这套 MD3 样式表，亮暗跟随站点外观设置 */
function siteIsDark() {
  return resolveThemeOptions(window.location.search).dark
}

function applyTheme() {
  const dark = siteIsDark()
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
  const prefix = window.location.pathname.includes('/exam-next') ? '../exam/' : './'
  const url = `${prefix}Styles/ealg/${dark ? 'dark' : 'light'}.css`
  if (link.getAttribute('href') !== url) link.setAttribute('href', url)
}

/* 只缩放看板内容；缩放到 html 上会把 teleport 出去的弹窗一起拉变形 */
function applyZoom() {
  const el = document.querySelector('.container')
  if (el) el.style.zoom = settings.zoom
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) Object.assign(settings, JSON.parse(raw))
  } catch (e) { /* 忽略 */ }
}

function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings })) } catch (e) { /* 忽略 */ }
  settingsOpen.value = false
  applyTheme()
  toast('设置已保存', 'success')
}

function needsTime(condition) {
  return condition === 'beforeStart' || condition === 'beforeEnd' || condition === 'afterEnd'
}

function addReminder() {
  reminders.value.push({ condition: 'beforeEnd', time: '15', audio: audioList.value[0] || '' })
}

function testAudio() {
  const first = reminders.value.find((r) => r.audio)
  if (!first) {
    toast('先选一条带音频的提醒', 'warning')
    return
  }
  if (!playAudio(first.audio)) toast('音频文件不可用', 'error')
}

function stopAudio() { stopAudioPlay() }

function saveReminders() {
  try {
    localStorage.setItem(REMINDER_KEY, JSON.stringify({
      enabled: reminderEnabled.value,
      list: reminders.value
    }))
  } catch (e) { /* 忽略 */ }
  rebuildTriggers()
  reminderOpen.value = false
  toast(reminderEnabled.value ? '提醒已保存' : '提醒已关闭', 'success')
}

function rebuildTriggers() {
  fired = new Set()
  triggers = reminderEnabled.value ? buildTriggers(reminders.value, config.examInfos) : []
  preload(reminders.value)
}

function checkReminders(t) {
  if (!reminderEnabled.value || !triggers.length) return
  const due = dueTriggers(triggers, fired, t.getTime())
  for (const d of due) {
    fired.add(d.key)
    playAudio(d.audio)
  }
}

function loadReminders() {
  try {
    const raw = localStorage.getItem(REMINDER_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      reminderEnabled.value = saved.enabled !== false
      reminders.value = normalizeReminders(saved.list)
      return
    }
  } catch (e) { /* 忽略 */ }

  const legacy = normalizeReminders(config.examReminders)
  reminders.value = legacy.length
    ? legacy
    : [
        { condition: 'beforeEnd', time: '15', audio: '距离结束还有15分钟' },
        { condition: 'end', time: '', audio: '考试结束' }
      ]
}

function onVisible() {
  if (document.visibilityState === 'visible') now.value = new Date()
}

onMounted(async () => {
  loadSettings()
  applyTheme()

  try {
    await loadManifest()
    audioList.value = audioNames()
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
  loadPaper()

  timer = setInterval(() => {
    const t = new Date()
    now.value = t
    checkReminders(t)
  }, 1000)

  document.addEventListener('visibilitychange', onVisible)


})

watch(clock, () => loadPaper())
watch(() => settings.zoom, applyZoom)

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
  padding: 24px;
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
  margin: 8px 0;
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
.es-table {
  min-width: 620px;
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
