<template>
  <div class="reminder-editor">
    <v-switch v-model="enabled" label="启用提醒" color="primary" hide-details class="mb-4" />

    <v-alert v-if="!audioList.length" type="warning" variant="tonal" density="compact" class="mb-3">
      音频清单加载失败，暂时无法选择铃声
    </v-alert>

    <template v-if="enabled">
      <div v-for="(r, i) in list" :key="i" class="row">
        <v-select
          v-model="r.condition"
          :items="conditionOptions"
          item-title="title"
          item-value="value"
          density="compact"
          variant="outlined"
          hide-details
          class="cond"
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
          class="mins"
        />
        <v-text-field
          v-else-if="r.condition === 'atTime'"
          v-model="r.time"
          type="datetime-local"
          density="compact"
          variant="outlined"
          hide-details
          class="at-time"
        />
        <v-select
          v-model="r.audio"
          :items="audioList"
          density="compact"
          variant="outlined"
          hide-details
          class="audio"
          placeholder="选择音频"
        />
        <v-btn icon variant="text" size="small" aria-label="移除" @click="list.splice(i, 1)">
          <v-icon :icon="mdiClose" size="18" />
        </v-btn>
      </div>

      <div class="d-flex flex-wrap ga-2 mt-2">
        <v-btn variant="tonal" @click="add">
          <v-icon :icon="mdiPlus" start />
          添加提醒
        </v-btn>
        <v-btn variant="text" @click="test">试听</v-btn>
        <v-btn variant="text" @click="stopAll">停止播放</v-btn>
      </div>

      <p class="tip">提醒按考试时间触发，只在看板页面打开时播放。可选音频 {{ audioList.length }} 项。</p>
    </template>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { CONDITIONS } from '../lib/reminders.js'
import { loadManifest, audioNames, preload, playAudio, stopAudio } from '../lib/audio.js'
import { mdiPlus, mdiClose } from '../lib/icons.js'

const props = defineProps({
  modelValue: { type: Object, default: () => ({ enabled: true, list: [] }) }
})
const emit = defineEmits(['update:modelValue'])

const conditionOptions = CONDITIONS
const enabled = ref(props.modelValue?.enabled !== false)
const list = ref(Array.isArray(props.modelValue?.list) ? props.modelValue.list.map((r) => ({ ...r })) : [])
const audioList = ref([])

function needsTime(condition) {
  return condition === 'beforeStart' || condition === 'beforeEnd' || condition === 'afterEnd'
}

function add() {
  list.value.push({ condition: 'beforeEnd', time: '15', audio: audioList.value[0] || '' })
}

function test() {
  const first = list.value.find((r) => r.audio)
  if (first) playAudio(first.audio)
}

function stopAll() {
  stopAudio()
}

function sync() {
  emit('update:modelValue', { enabled: enabled.value, list: list.value })
}

watch([enabled, list], sync, { deep: true })

// 父组件异步加载完配置后要同步进来；比较序列化结果避免来回互相覆盖
watch(() => props.modelValue, (v) => {
  if (!v) return
  const nextEnabled = v.enabled !== false
  const nextList = Array.isArray(v.list) ? v.list : []
  if (nextEnabled !== enabled.value) enabled.value = nextEnabled
  if (JSON.stringify(nextList) !== JSON.stringify(list.value)) {
    list.value = nextList.map((r) => ({ ...r }))
  }
}, { deep: true })

onMounted(async () => {
  await loadManifest()
  audioList.value = audioNames()
  preload(list.value)
})
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.cond { max-width: 190px; flex: 0 0 190px; }
.mins { max-width: 120px; flex: 0 0 120px; }
.at-time { max-width: 210px; flex: 0 0 210px; }
.audio { flex: 1 1 auto; min-width: 120px; }
.tip {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  margin: 12px 0 0;
}
@media (max-width: 960px) {
  .row { flex-wrap: wrap; }
  .cond, .mins, .at-time { flex: 1 1 100%; max-width: none; }
}
</style>
