<template>
  <v-text-field
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :error-messages="error ? [error] : []"
    autocomplete="off"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #append-inner>
      <div class="field-actions">
        <v-btn
          icon
          variant="text"
          size="small"
          density="comfortable"
          :aria-label="label + '，选择日期'"
          @click.stop="open('date')"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm12 8v9H5v-9h14z"/>
          </svg>
        </v-btn>
        <v-btn
          icon
          variant="text"
          size="small"
          density="comfortable"
          :aria-label="label + '，选择时间'"
          @click.stop="open('time')"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.1.8-1.3-4.5-2.7V7z"/>
          </svg>
        </v-btn>
      </div>
    </template>
  </v-text-field>

  <v-dialog v-model="dialog" :fullscreen="smAndDown" :max-width="mdAndUp ? 712 : 368">
    <v-card class="picker-card d-flex flex-column">
      <v-toolbar color="transparent" density="comfortable">
        <v-toolbar-title class="text-title-large">{{ label }}</v-toolbar-title>
        <v-btn icon variant="text" width="40" height="40" aria-label="关闭" @click="dialog = false">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
          </svg>
        </v-btn>
      </v-toolbar>

      <v-tabs v-if="!mdAndUp" v-model="tab" grow color="primary" density="compact">
        <v-tab value="date">日期</v-tab>
        <v-tab value="time">时间</v-tab>
      </v-tabs>

      <v-card-text class="picker-body" :class="{ 'pa-2': mdAndUp }">
        <div v-if="mdAndUp" class="picker-row">
          <v-date-picker
            :model-value="dateValue"
            :first-day-of-week="1"
            :show-adjacent-months="true"
            color="primary"
            header-color="surface"
            width="328"
            elevation="0"
            class="picker-plain"
            @update:model-value="onDate"
          />
          <v-time-picker
            :model-value="timeValue"
            format="24hr"
            color="primary"
            width="300"
            elevation="0"
            class="picker-plain"
            @update:model-value="onTime"
          />
        </div>

        <template v-else>
          <v-date-picker
            v-if="tab === 'date'"
            :model-value="dateValue"
            :first-day-of-week="1"
            :show-adjacent-months="true"
            color="primary"
            header-color="surface"
            width="100%"
            elevation="0"
            class="picker-plain"
            @update:model-value="onDate"
          />
          <v-time-picker
            v-else
            :model-value="timeValue"
            format="24hr"
            color="primary"
            width="100%"
            elevation="0"
            class="picker-plain"
            @update:model-value="onTime"
          />
        </template>
      </v-card-text>

      <v-sheet class="picker-preview px-4 py-3">
        <span class="text-title-medium">{{ previewText }}</span>
      </v-sheet>

      <v-card-actions class="px-4 py-3">
        <v-btn variant="text" @click="setNow">现在</v-btn>
        <v-btn variant="text" @click="clearValue">清空</v-btn>
        <v-spacer />
        <v-btn variant="text" @click="dialog = false">取消</v-btn>
        <v-btn variant="flat" color="primary" @click="confirm">确定</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { parseDateTime, isoToDateParts, pad } from '../lib/timeParse.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '时间' },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const { smAndDown, mdAndUp } = useDisplay()
const dialog = ref(false)
const tab = ref('date')
const dateValue = ref('')
const timeValue = ref('08:30')

function todayParts() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate(), hour: now.getHours(), minute: now.getMinutes() }
}

function normalizeDate(v) {
  if (!v) return ''
  if (Array.isArray(v)) return normalizeDate(v[0])
  if (v instanceof Date) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`
  if (typeof v === 'string') return v.slice(0, 10)
  if (typeof v === 'object' && v.year && v.month && v.day) {
    return `${v.year}-${pad(Number(v.month))}-${pad(Number(v.day))}`
  }
  return ''
}

function normalizeTime(v) {
  if (!v) return ''
  if (typeof v === 'string') return v.slice(0, 5)
  if (v instanceof Date) return `${pad(v.getHours())}:${pad(v.getMinutes())}`
  if (typeof v === 'object') {
    const h = v.hours ?? v.hour
    const m = v.minutes ?? v.minute
    if (h != null && m != null) return `${pad(Number(h))}:${pad(Number(m))}`
  }
  return ''
}

function onDate(v) {
  const d = normalizeDate(v)
  if (d) dateValue.value = d
}
function onTime(v) {
  const t = normalizeTime(v)
  if (t) timeValue.value = t
}

function open(initialTab) {
  const parsed = parseDateTime(props.modelValue, null)
  if (parsed.ok) {
    const p = isoToDateParts(parsed.iso)
    dateValue.value = `${p.year}-${pad(p.month)}-${pad(p.day)}`
    timeValue.value = `${pad(p.hour)}:${pad(p.minute)}`
  } else {
    const t = todayParts()
    dateValue.value = `${t.year}-${pad(t.month)}-${pad(t.day)}`
    timeValue.value = `${pad(t.hour)}:${pad(t.minute)}`
  }
  tab.value = initialTab === 'time' ? 'time' : 'date'
  dialog.value = true
}

const previewText = computed(() => (dateValue.value ? `${dateValue.value} ${timeValue.value}` : '未选择'))

function setNow() {
  const t = todayParts()
  dateValue.value = `${t.year}-${pad(t.month)}-${pad(t.day)}`
  timeValue.value = `${pad(t.hour)}:${pad(t.minute)}`
}

function clearValue() {
  emit('update:modelValue', '')
  dialog.value = false
}

function confirm() {
  if (dateValue.value) {
    emit('update:modelValue', `${dateValue.value} ${timeValue.value}`)
  }
  dialog.value = false
}
</script>

<style scoped>
.picker-card {
  overflow: hidden;
}
.picker-body {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  overflow-y: auto;
  overflow-x: hidden;
}
.picker-row {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 8px;
}
.picker-row .picker-plain {
  flex: 0 0 auto;
}
.picker-plain {
  border-radius: 12px;
  overflow: hidden;
}
/* 周数列即使不显示也会占位，把日期网格顶得偏右 */
.picker-plain :deep(.v-date-picker-month__weeks) {
  display: none;
}
/* color="primary" 会把 header 刷成满色块，MD3 的 date picker 头部只有文字没有底色 */
.picker-plain :deep(.v-picker__title),
.picker-plain :deep(.v-picker__header) {
  background: transparent !important;
  color: rgb(var(--v-theme-on-surface)) !important;
}
.picker-plain :deep(.v-picker__title__btn) {
  color: rgb(var(--v-theme-on-surface)) !important;
}
/* 日期格子保持正圆，不受全局按钮尺寸影响 */
.picker-plain :deep(.v-date-picker-month__day .v-btn) {
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  border-radius: 50% !important;
}
.field-actions {
  display: flex;
  align-items: center;
  gap: 0;
}
.picker-preview {
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  background: rgba(var(--v-theme-primary), 0.06);
}
</style>
