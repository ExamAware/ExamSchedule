<template>
  <div class="es-board" :class="boardClass">
    <!-- 顶部按钮 -->
    <div class="top-btn-group">
      <button @click="openEditor">编辑配置</button>
      <button @click="toggleFullscreen">全屏</button>
      <button @click="settingsOpen = true">设置</button>
    </div>
    <button id="return-btn" class="es-return" @click="goHome">返回</button>

    <div class="container">
      <h1 id="examName">
        {{ config.examName || '考试安排' }}
        <span id="room">{{ roomText }}</span>
      </h1>
      <p id="message">{{ config.message }}</p>

      <div class="content">
        <div class="left-column">
          <div class="clock-section">
            <div id="current-time">{{ clockText }}</div>
          </div>

          <div class="info-section">
            <div id="current-subject">{{ state.subject }}</div>
            <div id="exam-timing">{{ state.timing }}</div>

            <div v-if="state.showPaper && showPaper" id="paper-info">
              <div class="paper-count-container">
                <div class="paper-input-group">
                  <label>试卷:</label>
                  <div class="count-control">
                    <div class="count-btn-group">
                      <button class="count-btn" aria-label="减少" @click="bumpPaper('paperCount', -1)">
                        <v-icon :icon="mdiMinus" size="16" />
                      </button>
                      <button class="count-btn" aria-label="增加" @click="bumpPaper('paperCount', 1)">
                        <v-icon :icon="mdiPlus" size="16" />
                      </button>
                    </div>
                    <input type="number" min="0" :value="paper.paperCount" @change="onPaperInput('paperCount', $event)">
                  </div>
                  <span>张</span>
                </div>
                <div class="paper-input-group">
                  <label>答题卡:</label>
                  <div class="count-control">
                    <div class="count-btn-group">
                      <button class="count-btn" aria-label="减少" @click="bumpPaper('sheetCount', -1)">
                        <v-icon :icon="mdiMinus" size="16" />
                      </button>
                      <button class="count-btn" aria-label="增加" @click="bumpPaper('sheetCount', 1)">
                        <v-icon :icon="mdiPlus" size="16" />
                      </button>
                    </div>
                    <input type="number" min="0" :value="paper.sheetCount" @change="onPaperInput('sheetCount', $event)">
                  </div>
                  <span>张</span>
                </div>
              </div>
            </div>

            <div v-if="state.remaining" id="remaining-time" :style="{ color: state.remainingColor, fontWeight: state.remainingBold ? 'bold' : 'normal' }">
              {{ state.remaining }}
            </div>
            <div id="status" :style="{ color: state.statusColor }">{{ state.status }}</div>
          </div>
        </div>

        <div class="right-column">
          <table>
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
          </table>
        </div>
      </div>
    </div>

    <!-- 设置 -->
    <v-dialog v-model="settingsOpen" max-width="460">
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
          <v-text-field v-model="settings.room" label="考场号" class="mb-4" />
          <v-slider
            v-model="settings.zoom"
            :min="0.5"
            :max="2"
            :step="0.1"
            label="页面缩放"
            thumb-label
            class="mb-2"
          />
          <v-divider class="my-3" />
          <v-select
            v-model="settings.theme"
            :items="themeOptions"
            item-title="title"
            item-value="value"
            label="主题"
            class="mb-3"
          />
          <v-switch v-model="settings.dark" label="深色模式" color="primary" hide-details class="mb-2" />
          <v-switch v-model="settings.autoSwitch" label="自动切换显示" color="primary" hide-details />
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="settingsOpen = false">取消</v-btn>
          <v-btn variant="flat" color="primary" @click="saveSettings">保存</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snack.show" :color="snack.color" location="bottom" :timeout="2600">
      {{ snack.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { loadConfig, computeState, groupByDate, loadPaperInfo, savePaperInfo } from '../lib/examData.js'
import { mdiPlus, mdiMinus } from '../lib/icons.js'

const STORAGE_KEY = 'examBoardSettings'

const themeOptions = [
  { title: 'EALG（默认）', value: 'ealg' },
  { title: 'Material Design 2', value: 'md2' },
  { title: 'Material Design 3', value: 'md3' },
  { title: '经典', value: 'old' }
]

const config = reactive({ examName: '', message: '', examInfos: [] })
const settings = reactive({ offset: 0, room: '', zoom: 1, theme: 'ealg', dark: true, autoSwitch: false })
const paper = reactive({ paperCount: 0, paperPages: 0, sheetCount: 0, sheetPages: 0 })

const now = ref(new Date())
const settingsOpen = ref(false)
const showPaper = ref(false)
const snack = reactive({ show: false, text: '', color: 'primary' })

let timer = null

const clock = computed(() => new Date(now.value.getTime() + Number(settings.offset || 0) * 1000))
const clockText = computed(() => clock.value.toLocaleTimeString('zh-CN', { hour12: false }))
const state = computed(() => computeState(config.examInfos, clock.value))
const groups = computed(() => groupByDate(config.examInfos, clock.value))
const roomText = computed(() => settings.room || '')
const boardClass = computed(() => [`theme-${settings.theme}`, settings.dark ? 'dark' : 'light'])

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

function bumpPaper(key, delta) {
  paper[key] = Math.max(0, (Number(paper[key]) || 0) + delta)
  savePaperInfo(paper)
}

function onPaperInput(key, e) {
  paper[key] = Math.max(0, Number(e.target.value) || 0)
  savePaperInfo(paper)
}

/* 主题样式表按需加载，复用 exam/Styles 里现成的四套 */
function applyTheme() {
  const id = 'es-theme-link'
  let link = document.getElementById(id)
  if (!link) {
    link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    document.head.appendChild(link)
  }
  const url = `../exam/Styles/${settings.theme}/${settings.dark ? 'dark' : 'light'}.css`
  if (link.getAttribute('href') !== url) link.setAttribute('href', url)
  document.documentElement.style.zoom = settings.zoom
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    Object.assign(settings, JSON.parse(raw))
  } catch (e) { /* 忽略损坏的设置 */ }
}

function saveSettings() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...settings })) } catch (e) { /* 忽略 */ }
  settingsOpen.value = false
  applyTheme()
  toast('设置已保存', 'success')
}

watch(() => [settings.theme, settings.dark, settings.zoom], applyTheme)
watch(() => state.value.endingSoon, (v) => {
  if (v) showPaper.value = true
})

onMounted(async () => {
  loadSettings()
  applyTheme()
  Object.assign(paper, loadPaperInfo())

  try {
    const { data } = await loadConfig(window.location.search, window.location.href)
    Object.assign(config, {
      examName: data.examName || '',
      message: data.message || '',
      examInfos: Array.isArray(data.examInfos) ? data.examInfos : []
    })
  } catch (e) {
    toast('考试数据加载失败：' + e.message, 'error')
  }

  timer = setInterval(() => { now.value = new Date() }, 1000)

})

onBeforeUnmount(() => clearInterval(timer))
</script>

<style>
html, body { margin: 0; padding: 0; }
.es-board {
  min-height: 100vh;
}
.es-return {
  position: fixed;
  left: 20px;
  top: 20px;
  z-index: 20;
}
.es-date-cell {
  white-space: nowrap;
  line-height: 1.4;
}
.es-on-going { color: #5ba838; }
.es-ended { color: #d32f2f; }
.es-pending { color: #dba014; }
.paper-count-container {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}
.paper-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.count-control {
  display: flex;
  align-items: center;
  gap: 4px;
}
.count-btn-group {
  display: flex;
  flex-direction: column;
}
.count-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0 4px;
  color: inherit;
  line-height: 1;
}
.count-btn .material-symbols-outlined { font-size: 18px; }
.count-control input {
  width: 56px;
  text-align: center;
  font: inherit;
  color: inherit;
  background: rgba(127, 127, 127, .16);
  border: none;
  border-radius: 6px;
  padding: 4px 6px;
}
</style>
