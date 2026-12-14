<template>
  <v-app class="es-app">
    <v-app-bar flat color="surface" height="64" class="es-bar">
      <v-btn icon variant="text" aria-label="返回首页" @click="goHome">
        <v-icon :icon="mdiArrowLeft" />
      </v-btn>
      <v-toolbar-title class="text-title-large">{{ config.examName || '考试安排' }}</v-toolbar-title>
      <v-chip v-if="roomText" variant="tonal" class="ml-2">{{ roomText }}</v-chip>

      <v-spacer />

      <v-btn icon variant="text" aria-label="编辑配置" @click="openEditor">
        <v-icon :icon="mdiPencilOutline" />
      </v-btn>
      <v-btn icon variant="text" aria-label="全屏" @click="toggleFullscreen">
        <v-icon :icon="mdiFullscreen" />
      </v-btn>
      <v-btn icon variant="text" aria-label="提醒设置" @click="openReminders">
        <v-icon :icon="mdiBellOutline" />
      </v-btn>
      <v-btn icon variant="text" aria-label="显示设置" @click="settingsOpen = true">
        <v-icon :icon="mdiTuneVariant" />
      </v-btn>
    </v-app-bar>

    <v-main>
      <v-container fluid class="es-main">
        <v-row dense>
          <!-- 左：时钟与状态 -->
          <v-col cols="12" md="5">
            <v-card class="es-clock-card" variant="flat">
              <div class="es-clock">{{ clockText }}</div>
            </v-card>

            <v-card class="es-state-card mt-4" variant="flat">
              <v-card-text>
                <div class="es-subject">{{ state.subject }}</div>
                <div v-if="state.timing" class="es-timing">{{ state.timing }}</div>
                <div v-if="state.remaining" class="es-remaining" :class="remainingClass">{{ state.remaining }}</div>
                <div v-if="state.status" class="es-status" :class="statusClass">{{ state.status }}</div>

                <div v-if="state.showPaper" class="es-paper">
                  <div class="es-paper-group">
                    <span class="es-paper-label">试卷</span>
                    <v-btn icon size="small" variant="text" aria-label="减少" @click="bumpPaper('paperCount', -1)">
                      <v-icon :icon="mdiMinus" size="18" />
                    </v-btn>
                    <span class="es-paper-value">{{ paper.paperCount }}</span>
                    <v-btn icon size="small" variant="text" aria-label="增加" @click="bumpPaper('paperCount', 1)">
                      <v-icon :icon="mdiPlus" size="18" />
                    </v-btn>
                    <span class="es-paper-unit">张</span>
                  </div>
                  <div class="es-paper-group">
                    <span class="es-paper-label">答题卡</span>
                    <v-btn icon size="small" variant="text" aria-label="减少" @click="bumpPaper('sheetCount', -1)">
                      <v-icon :icon="mdiMinus" size="18" />
                    </v-btn>
                    <span class="es-paper-value">{{ paper.sheetCount }}</span>
                    <v-btn icon size="small" variant="text" aria-label="增加" @click="bumpPaper('sheetCount', 1)">
                      <v-icon :icon="mdiPlus" size="18" />
                    </v-btn>
                    <span class="es-paper-unit">张</span>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <!-- 右：科目表 -->
          <v-col cols="12" md="7">
            <v-card variant="flat" class="es-table-card">
              <v-table density="compact" hover class="es-table">
                <thead>
                  <tr>
                    <th class="es-th-date">时间</th>
                    <th>科目</th>
                    <th class="es-th-time">开始</th>
                    <th class="es-th-time">结束</th>
                    <th class="es-th-status">状态</th>
                  </tr>
                </thead>
                <tbody>
                  <template v-for="group in groups" :key="group.date + group.slot">
                    <template v-for="(item, gi) in group.items" :key="item.name + item.start">
                      <tr v-for="(subject, si) in item.subjects" :key="subject + si">
                        <td v-if="gi === 0 && si === 0" :rowspan="group.rowspan" class="es-td-date">
                          {{ group.date }}<br><span class="es-td-slot">{{ group.slot }}</span>
                        </td>
                        <td>{{ subject }}</td>
                        <td v-if="si === 0" :rowspan="item.subjects.length">{{ hhmm(item.startAt) }}</td>
                        <td v-if="si === 0" :rowspan="item.subjects.length">{{ hhmm(item.endAt) }}</td>
                        <td v-if="si === 0" :rowspan="item.subjects.length">
                          <span class="es-tag" :class="tagClass(item.status)">{{ item.status }}</span>
                        </td>
                      </tr>
                    </template>
                  </template>
                </tbody>
              </v-table>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <!-- 显示设置 -->
    <v-dialog v-model="settingsOpen" max-width="440">
      <v-card>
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

          <v-switch v-model="settings.dark" label="深色显示" color="primary" hide-details class="mb-2" />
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
      <v-card>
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

    <v-snackbar v-model="snack.show" :color="snack.color" location="bottom" :timeout="2600">
      {{ snack.text }}
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useTheme } from 'vuetify'
import { loadConfig, computeState, groupByDate, loadPaperInfo, savePaperInfo } from '../lib/examData.js'
import { buildTriggers, dueTriggers, normalizeReminders, CONDITIONS } from '../lib/reminders.js'
import { loadManifest, audioNames, preload, playAudio, stopAudio as stopAudioPlay } from '../lib/audio.js'
import {
  mdiArrowLeft, mdiFullscreen, mdiBellOutline, mdiTuneVariant,
  mdiPlus, mdiMinus, mdiClose, mdiPencilOutline
} from '../lib/icons.js'

const SETTINGS_KEY = 'examBoardSettings'
const REMINDER_KEY = 'examBoardReminders'

const theme = useTheme()
const conditionOptions = CONDITIONS

const config = reactive({ examName: '', message: '', examInfos: [], examReminders: [] })
const settings = reactive({ offset: 0, room: '', zoom: 1, dark: true, autoToggle: false })
const paper = reactive({ paperCount: 0, sheetCount: 0 })

const now = ref(new Date())
const settingsOpen = ref(false)
const reminderOpen = ref(false)
const reminderEnabled = ref(true)
const reminders = ref([])
const audioList = ref([])
const snack = reactive({ show: false, text: '', color: 'primary' })

let timer = null
let fired = new Set()
let triggers = []

const clock = computed(() => new Date(now.value.getTime() + Number(settings.offset || 0) * 1000))
const clockText = computed(() => clock.value.toLocaleTimeString('zh-CN', { hour12: false }))
const state = computed(() => computeState(config.examInfos, clock.value))
const groups = computed(() => groupByDate(config.examInfos, clock.value))
const roomText = computed(() => settings.room || '')

const statusClass = computed(() => {
  if (state.value.status.includes('即将结束')) return 'is-urgent'
  if (state.value.status.includes('进行中')) return 'is-live'
  if (state.value.status.includes('即将开始')) return 'is-soon'
  if (state.value.status.includes('已结束')) return 'is-ended'
  return 'is-idle'
})

const remainingClass = computed(() => (state.value.endingSoon ? 'is-urgent' : 'is-live'))

function tagClass(status) {
  if (status === '进行中') return 'tag-live'
  if (status === '即将开始') return 'tag-soon'
  if (status === '已结束') return 'tag-ended'
  return 'tag-idle'
}

function hhmm(d) {
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

function toast(text, color = 'primary') {
  snack.text = text
  snack.color = color
  snack.show = true
}

function goHome() { window.location.href = '../' }
function openEditor() { window.location.href = '../edit/' }

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen && document.documentElement.requestFullscreen()
  } else if (document.exitFullscreen) {
    document.exitFullscreen()
  }
}

/* 试卷张数按考试区分，旧版全局共用一份，换场次会串 */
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

function persistPaper() {
  const all = loadPaperInfo()
  all[paperKey()] = { paperCount: paper.paperCount, sheetCount: paper.sheetCount }
  savePaperInfo(all)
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
  applyDisplay()
  toast('设置已保存', 'success')
}

function applyDisplay() {
  theme.global.name.value = settings.dark ? 'esDark' : 'esLight'
  document.documentElement.style.zoom = settings.zoom
}

function openReminders() {
  reminderOpen.value = true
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

function stopAudio() {
  stopAudioPlay()
}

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

  // 兼容旧版的 examReminders（存在配置里）
  const legacy = normalizeReminders(config.examReminders)
  reminders.value = legacy.length
    ? legacy
    : [
        { condition: 'beforeEnd', time: '15', audio: '距离结束还有15分钟' },
        { condition: 'end', time: '', audio: '考试结束' }
      ]
}

onMounted(async () => {
  loadSettings()
  applyDisplay()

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

  // 切回前台立刻重算，避免后台节流导致时间滞后
  document.addEventListener('visibilitychange', onVisible)

})

function onVisible() {
  if (document.visibilityState === 'visible') now.value = new Date()
}

watch(clock, () => loadPaper())
watch(() => settings.zoom, () => { document.documentElement.style.zoom = settings.zoom })

onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', onVisible)
  stopAudioPlay()
})
</script>

<style>
html, body { margin: 0; padding: 0; }
.es-app {
  background: rgb(var(--v-theme-background)) !important;
  min-height: 100vh;
}
.es-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.es-main {
  padding: 24px !important;
  max-width: 1800px;
  margin: 0 auto;
}
.es-clock-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 24px !important;
}
.es-clock {
  font-size: clamp(64px, 9vw, 190px);
  line-height: 1.05;
  font-weight: 500;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  color: rgb(var(--v-theme-on-surface));
  text-align: center;
  padding: 12px 16px;
}
.es-state-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 24px !important;
}
.es-subject {
  font-size: clamp(22px, 2.4vw, 34px);
  font-weight: 500;
  margin-bottom: 6px;
}
.es-timing {
  font-size: clamp(15px, 1.4vw, 20px);
  color: rgba(var(--v-theme-on-surface), 0.62);
  margin-bottom: 6px;
}
.es-remaining {
  font-size: clamp(20px, 2vw, 28px);
  font-variant-numeric: tabular-nums;
  margin-bottom: 4px;
}
.es-status {
  font-size: clamp(20px, 2vw, 28px);
  font-weight: 500;
}
.is-live { color: rgb(var(--v-theme-success)); }
.is-urgent { color: rgb(var(--v-theme-error)); }
.is-soon { color: rgb(var(--v-theme-warning)); }
.is-ended { color: rgb(var(--v-theme-error)); }
.is-idle { color: rgba(var(--v-theme-on-surface), 0.7); }

.es-paper {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.es-paper-group {
  display: flex;
  align-items: center;
  gap: 4px;
}
.es-paper-label {
  font-size: 14px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  margin-right: 6px;
}
.es-paper-value {
  min-width: 32px;
  text-align: center;
  font-size: 20px;
  font-variant-numeric: tabular-nums;
}
.es-paper-unit {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.es-table-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 24px !important;
  overflow: hidden;
}
.es-table :deep(th) {
  font-size: 14px;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.6);
  height: 40px !important;
}
.es-table :deep(td) {
  font-size: clamp(15px, 1.5vw, 20px);
  height: 44px !important;
  padding-top: 4px !important;
  padding-bottom: 4px !important;
  vertical-align: middle;
}
.es-th-date, .es-td-date { width: 108px; }
.es-th-time { width: 92px; }
.es-th-status { width: 108px; }
.es-td-date {
  white-space: nowrap;
  font-size: clamp(13px, 1.2vw, 16px) !important;
  color: rgba(var(--v-theme-on-surface), 0.66);
}
.es-td-slot { opacity: 0.75; }

.es-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: clamp(12px, 1.1vw, 15px);
  white-space: nowrap;
}
.tag-live { background: rgba(var(--v-theme-success), 0.16); color: rgb(var(--v-theme-success)); }
.tag-soon { background: rgba(var(--v-theme-warning), 0.16); color: rgb(var(--v-theme-warning)); }
.tag-ended { background: rgba(var(--v-theme-error), 0.12); color: rgb(var(--v-theme-error)); }
.tag-idle { background: rgba(var(--v-theme-on-surface), 0.08); color: rgba(var(--v-theme-on-surface), 0.7); }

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
  .es-main { padding: 16px !important; }
  .es-reminder-row { flex-wrap: wrap; }
  .es-reminder-cond, .es-reminder-time, .es-reminder-time-wide { flex: 1 1 100%; max-width: none; }
}
</style>
