<template>
  <v-dialog :model-value="modelValue" :fullscreen="smAndDown" max-width="680" @update:model-value="$emit('update:modelValue', $event)">
    <v-card class="d-flex flex-column">
      <v-toolbar color="transparent" density="comfortable">
        <v-toolbar-title class="text-title-large">批量粘贴</v-toolbar-title>
        <v-btn icon variant="text" aria-label="关闭" @click="$emit('update:modelValue', false)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
        </v-btn>
      </v-toolbar>
      <v-card-text class="pt-0 flex-grow-1 d-flex flex-column">
        <p class="text-body-medium text-medium-emphasis mb-3">
          从 Excel 或表格里直接复制粘贴。每行一场，列顺序为
          <b>科目 · 开始 · 结束 · 提醒分钟（可选）</b>，用 Tab 或逗号分隔。
        </p>
        <v-textarea
          v-model="text"
          variant="outlined"
          rows="8"
          hide-details
          spellcheck="false"
          placeholder="语文&#9;2026-06-07 08:30&#9;2026-06-07 11:00&#9;15&#10;数学&#9;2026-06-07 14:30&#9;2026-06-07 16:30"
          class="flex-grow-1 paste-area"
        />
      </v-card-text>
      <v-card-actions class="px-4 pb-4">
        <v-btn variant="text" @click="$emit('update:modelValue', false)">取消</v-btn>
        <v-spacer />
        <v-btn variant="flat" color="primary" size="large" @click="confirm">追加 {{ count }} 场</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'apply'])
const { smAndDown } = useDisplay()
const text = ref('')

const count = computed(() => text.value.split(/\r?\n/).filter((l) => l.trim()).length)

function confirm() {
  emit('apply', text.value)
  text.value = ''
}
</script>

<style scoped>
.paste-area :deep(textarea) {
  font-family: 'Roboto Mono', Consolas, monospace;
  font-size: 13px;
  line-height: 1.6;
}
</style>
