<template>
  <v-app>
    <v-app-bar flat color="surface" height="64" class="app-bar">
      <v-btn icon variant="text" aria-label="返回首页" @click="goBack">
        <v-icon :icon="mdiArrowLeft" />
      </v-btn>
      <v-toolbar-title class="text-title-large">考试配置编辑器</v-toolbar-title>
    </v-app-bar>

    <v-main :style="{ paddingBottom: smAndDown ? '96px' : '32px' }">
      <v-container class="py-5 editor-container">

        <v-card class="mb-4">
          <v-card-item>
            <v-card-title class="text-title-medium">基本信息</v-card-title>
          </v-card-item>
          <v-card-text>
            <v-row dense>
              <v-col cols="12" md="6">
                <v-text-field v-model="state.examName" label="考试名称" placeholder="高三一调" />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field v-model="state.room" label="考场号（可选）" placeholder="不填则不显示" />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="state.message" label="提示语" placeholder="沉着应对，冷静答题。" />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-item>
            <div class="d-flex align-center flex-wrap ga-2">
              <v-card-title class="text-title-medium pa-0">考试科目</v-card-title>
              <v-chip size="small" variant="tonal">
                共 {{ state.exams.length }} 场
              </v-chip>
              <v-chip v-if="errorCount" size="small" color="error" variant="tonal">
                {{ errorCount }} 行待修正
              </v-chip>
            </div>
          </v-card-item>

          <v-card-text>
            <p v-if="!state.exams.length" class="text-body-medium text-medium-emphasis text-center py-8">
              还没有考试。用「添加考试」或「批量粘贴」开始。
            </p>

            <v-row v-else dense>
              <v-col v-for="(exam, i) in state.exams" :key="exam._key" cols="12" md="6">
                <ExamItem
                  :exam="exam"
                  :index="i"
                  :last="i === state.exams.length - 1"
                  :errors="errors[i] || {}"
                  class="mb-3"
                  @move="(d) => moveExam(i, d)"
                  @remove="removeExam(i)"
                />
              </v-col>
            </v-row>

            <div class="d-flex flex-wrap ga-2 mt-2">
              <v-btn variant="flat" color="primary" size="large" @click="addExam">添加考试</v-btn>
              <v-btn variant="tonal" size="large" @click="sortExams">按时间排序</v-btn>
              <v-btn variant="tonal" size="large" @click="pasteOpen = true">批量粘贴</v-btn>
              <v-btn variant="tonal" size="large" @click="fileInput.click()">导入 JSON</v-btn>
              <input ref="fileInput" type="file" accept=".json,application/json" hidden @change="importFile" />
            </div>

            <p class="text-body-small text-medium-emphasis mt-3">
              时间支持 <code>2026-06-07 08:30</code>、<code>2026/6/7 8:30</code>、<code>6月7日 8:30</code>、<code>下午2:30</code>；
              只写 <code>8:30</code> 时沿用上一行的日期。点输入框右侧的日历图标可以调出系统选择器。
            </p>
          </v-card-text>
        </v-card>

        <v-card class="mt-4">
          <v-card-item>
            <v-card-title class="text-title-medium">输出</v-card-title>
          </v-card-item>
          <v-card-text>
            <div class="d-flex flex-wrap ga-2">
              <v-btn variant="flat" color="primary" size="large" @click="save">保存到本机</v-btn>
              <v-btn variant="tonal" size="large" @click="exportJson">导出 JSON</v-btn>
              <v-btn variant="tonal" size="large" @click="makeLink">生成分享链接</v-btn>
              <v-btn variant="tonal" size="large" @click="openBoard">打开看板</v-btn>
              <v-btn variant="text" color="error" size="large" @click="confirmClear = true">清除本机配置</v-btn>
            </div>
            <p class="text-body-small text-medium-emphasis mt-3">
              保存到本机写入浏览器 localStorage（<code>localExamConfig</code>），同域下的看板刷新即生效。
              分享链接把整份配置编进 URL，别人点开就用，不需要服务器。
            </p>
          </v-card-text>
        </v-card>
        <v-card class="mt-4">
          <v-card-item>
            <v-card-title class="text-title-medium">提醒铃声</v-card-title>
            <v-card-subtitle class="text-body-medium pt-1">
              按考试时间自动播放，大屏看板打开时生效。
            </v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <ReminderEditor v-model="reminderConfig" />
          </v-card-text>
        </v-card>
      </v-container>
    </v-main>

    <div class="alert-fixed">
      <v-alert
        v-model="alert.show"
        :timeout="4000"
        timer="bottom"
        :title="alert.title"
        :text="alert.text"
        :type="alert.type"
        variant="flat"
        closable
        class="alert-box"
      />
    </div>

    <div v-if="smAndDown" class="bottom-bar">
      <v-btn variant="tonal" size="large" class="flex-1" @click="addExam">添加</v-btn>
      <v-btn variant="flat" color="primary" size="large" class="flex-1" @click="save">保存到本机</v-btn>
    </div>

    <PasteDialog v-model="pasteOpen" @apply="applyPaste" />

    <v-dialog v-model="linkOpen" max-width="620">
      <v-card title="分享链接">
        <v-card-text>
          <p class="text-body-medium text-medium-emphasis mb-3">
            整份配置已经编进这条链接，发给别人打开即可。
          </p>
          <v-textarea
            :model-value="link"
            rows="3"
            readonly
            variant="outlined"
            hide-details
            class="link-box"
            @focus="$event.target.select()"
          />
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-btn variant="text" @click="linkOpen = false">关闭</v-btn>
          <v-spacer />
          <v-btn variant="flat" color="primary" @click="copyLink">复制</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="confirmClear" max-width="440">
      <v-card>
        <v-card-item>
          <v-card-title class="text-title-large d-flex align-center ga-2">
            <v-icon :icon="mdiAlertOutline" color="error" />
            清除本机配置？
          </v-card-title>
        </v-card-item>
        <v-card-text class="text-body-medium">
          会删掉这个浏览器里保存的配置（<code>localExamConfig</code>），看板刷新后会回到服务器上的
          <code>exam_config.json</code>。
          <br />
          已经导出的文件和分享链接不受影响。这一步在浏览器里撤不回来。
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="confirmClear = false">取消</v-btn>
          <v-btn variant="flat" color="error" @click="doClear">清除</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>


  </v-app>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import ExamItem from '../components/ExamItem.vue'
import PasteDialog from '../components/PasteDialog.vue'
import ReminderEditor from '../components/ReminderEditor.vue'
import {
  LS_KEY, fromConfig, buildConfig, validateExams, loadLocal, saveLocal, clearLocal,
  configFromQuery, shareLink, parseDateTime, isoToDateParts
} from '../lib/helpers.js'
import { mdiArrowLeft, mdiAlertOutline } from '../lib/icons.js'

const { smAndDown } = useDisplay()

const state = reactive({ examName: '', message: '', room: '', exams: [], extra: {} })
const pasteOpen = ref(false)

const REMINDER_KEY = 'examBoardReminders'
const reminderConfig = ref({ enabled: true, list: [] })

function loadReminders() {
  try {
    const raw = localStorage.getItem(REMINDER_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      reminderConfig.value = {
        enabled: saved.enabled !== false,
        list: Array.isArray(saved.list) ? saved.list : []
      }
      return
    }
  } catch (e) { /* 忽略 */ }
  reminderConfig.value = {
    enabled: true,
    list: [
      { condition: 'beforeEnd', time: '15', audio: '距离结束还有15分钟' },
      { condition: 'end', time: '', audio: '考试结束' }
    ]
  }
}

watch(reminderConfig, (v) => {
  try { localStorage.setItem(REMINDER_KEY, JSON.stringify(v)) } catch (e) { /* 忽略 */ }
}, { deep: true })
const linkOpen = ref(false)
const link = ref('')
const fileInput = ref(null)
const alert = reactive({ show: false, title: '', text: '', type: 'info' })
const ALERT_TYPE = { primary: 'info', info: 'info', success: 'success', error: 'error', warning: 'warning' }
const confirmClear = ref(false)

let keySeq = 0
function withKeys(exams) {
  exams.forEach((e) => { e._key = ++keySeq })
  return exams
}

const errors = computed(() => validateExams(state.exams))
const errorCount = computed(() => Object.keys(errors.value).length)

function applyState(next) {
  state.examName = next.examName
  state.message = next.message
  state.room = next.room
  state.extra = next.extra
  state.exams = withKeys(next.exams)
}

const ALERT_TITLE = { info: '提示', success: '已完成', error: '出错了', warning: '注意' }

function notify(text, kind = 'info') {
  const type = ALERT_TYPE[kind] || 'info'
  alert.type = type
  alert.title = ALERT_TITLE[type] || '提示'
  alert.text = text
  alert.show = true
}

function goBack() {
  window.location.href = '../'
}

function addExam() {
  state.exams.push({
    _key: ++keySeq,
    name: '',
    startText: '',
    endText: '',
    alertTime: 15
  })
}

function moveExam(index, delta) {
  const to = index + delta
  if (to < 0 || to >= state.exams.length) return
  const arr = state.exams
  const tmp = arr[index]
  arr[index] = arr[to]
  arr[to] = tmp
}

function removeExam(index) {
  state.exams.splice(index, 1)
}

function sortExams() {
  const keyed = []
  let cursor = null
  for (const it of state.exams) {
    const st = parseDateTime(it.startText, cursor)
    if (!st.ok) {
      notify('有 ' + (state.exams.length - keyed.length) + ' 行时间识别不了，先修一下', 'error')
      return
    }
    cursor = isoToDateParts(st.iso)
    keyed.push({ it, iso: st.iso })
  }
  keyed.sort((a, b) => new Date(a.iso) - new Date(b.iso))
  state.exams = keyed.map((x) => x.it)
  notify('已按开始时间排序')
}

function applyPaste(text) {
  const lines = String(text || '').split(/\r?\n/)
  let added = 0
  let skipped = 0
  let cursor = null
  for (const line of lines) {
    if (!line.trim()) continue
    const cols = line.includes('\t') ? line.split('\t') : line.split(/[,，]/)
    if (cols.length < 3) { skipped++; continue }
    const name = String(cols[0] || '').trim()
    if (!name) { skipped++; continue }
    const startRaw = String(cols[1] || '').trim()
    const endRaw = String(cols[2] || '').trim()
    let alert = 15
    if (cols.length > 3) {
      const n = parseInt(String(cols[3]).trim(), 10)
      if (!Number.isNaN(n)) alert = n
    }
    const st = parseDateTime(startRaw, cursor)
    if (st.ok) cursor = isoToDateParts(st.iso)
    const en = parseDateTime(endRaw, cursor)
    if (en.ok) cursor = isoToDateParts(en.iso)
    state.exams.push({
      _key: ++keySeq,
      name,
      startText: st.ok ? st.iso.replace('T', ' ').slice(0, 16) : startRaw,
      endText: en.ok ? en.iso.replace('T', ' ').slice(0, 16) : endRaw,
      alertTime: alert
    })
    added++
  }
  pasteOpen.value = false
  if (added && skipped) notify(`追加 ${added} 场，跳过 ${skipped} 行`, 'warning')
  else if (added) notify(`追加 ${added} 场`, 'success')
  else notify('没有解析出任何一行', 'error')
}

function guard() {
  if (errorCount.value) {
    notify(`还有 ${errorCount.value} 行没填对`, 'error')
    const first = document.querySelector('.exam-item--error')
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return false
  }
  if (!state.exams.length) {
    notify('至少要有了一场考试', 'error')
    return false
  }
  return true
}

function save() {
  if (!guard()) return
  try {
    saveLocal(buildConfig(state))
    notify('已保存，看板刷新即生效', 'success')
  } catch (e) {
    notify('保存失败：' + e.message, 'error')
  }
}

function exportJson() {
  if (!guard()) return
  const blob = new Blob([JSON.stringify(buildConfig(state), null, 4)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'exam_config.json'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  notify('已导出 exam_config.json', 'success')
}

function makeLink() {
  if (!guard()) return
  link.value = shareLink(buildConfig(state), window.location.href)
  linkOpen.value = true
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(link.value)
    notify('已复制到剪贴板', 'success')
  } catch (e) {
    notify('复制失败，请手动选择', 'error')
  }
}

function openBoard() {
  window.open('../exam/', '_blank')
}

function doClear() {
  confirmClear.value = false
  try {
    clearLocal()
    notify('本机配置已清除，看板会回到 exam_config.json', 'success')
  } catch (e) {
    notify('清除失败：' + e.message, 'error')
  }
}

function importFile(event) {
  const file = event.target.files && event.target.files[0]
  event.target.value = ''
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      applyState(fromConfig(JSON.parse(String(reader.result))))
      notify('导入成功，别忘了保存', 'success')
    } catch (e) {
      notify('这个文件不是合法 JSON', 'error')
    }
  }
  reader.onerror = () => notify('读文件失败', 'error')
  reader.readAsText(file, 'utf-8')
}


onMounted(async () => {
  loadReminders()
  const fromUrl = configFromQuery(window.location.search)
  if (fromUrl) {
    applyState(fromConfig(fromUrl))
    notify('已从链接载入配置')
    return
  }
  const local = loadLocal()
  if (local) {
    applyState(fromConfig(local))
    notify('已载入本机保存的配置')
    return
  }
  try {
    const res = await fetch(new URL('../exam/exam_config.json', window.location.href), { cache: 'no-store' })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    applyState(fromConfig(await res.json()))
    notify('已载入 exam_config.json 作为模板')
  } catch (e) {
    notify('没读到默认配置，手动填吧', 'warning')
  }
})
</script>

<style scoped>
.app-bar {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.editor-container {
  max-width: 1040px;
}
.alert-fixed {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 100;
  width: min(400px, calc(100vw - 32px));
  pointer-events: none;
}
.alert-box {
  pointer-events: auto;
  border-radius: 12px !important;
}
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  display: flex;
  gap: 8px;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
  background: rgba(var(--v-theme-surface), 0.92);
  backdrop-filter: blur(12px);
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.flex-1 {
  flex: 1 1 0;
}
.link-box :deep(textarea) {
  font-family: 'Roboto Mono', Consolas, monospace;
  font-size: 12px;
}
code {
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.06);
  font-family: 'Roboto Mono', Consolas, monospace;
  font-size: 0.85em;
}
</style>
