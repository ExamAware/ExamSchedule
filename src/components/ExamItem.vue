<template>
  <v-card class="exam-item" :class="{ 'exam-item--error': hasError }">
    <div class="exam-item__head">
      <span class="exam-item__idx">第 {{ index + 1 }} 场</span>
      <v-chip v-if="duration" size="small" variant="tonal" density="comfortable">{{ duration }}</v-chip>
      <v-spacer />
      <v-btn icon variant="text" size="small" :disabled="index === 0" aria-label="上移" @click="$emit('move', -1)">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 5l7 7h-4v7h-6v-7H5z"/></svg>
      </v-btn>
      <v-btn icon variant="text" size="small" :disabled="last" aria-label="下移" @click="$emit('move', 1)">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 19l-7-7h4V5h6v7h4z"/></svg>
      </v-btn>
      <v-btn icon variant="text" size="small" aria-label="删除本场" @click="$emit('remove')">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
      </v-btn>
    </div>

    <v-card-text class="pt-0">
      <v-row dense>
        <v-col cols="12">
          <v-text-field
            v-model="exam.name"
            label="科目"
            placeholder="语文"
            :error-messages="errors.name ? [errors.name] : []"
          />
        </v-col>
        <v-col cols="12" sm="6">
          <TimeField v-model="exam.startText" label="开始" placeholder="2026-06-07 08:30" :error="errors.start || ''" />
        </v-col>
        <v-col cols="12" sm="6">
          <TimeField v-model="exam.endText" label="结束" placeholder="2026-06-07 11:00" :error="errors.end || ''" />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model.number="exam.alertTime"
            type="number"
            label="提前提醒"
            suffix="分钟"
            min="0"
            max="120"
            hide-spin-buttons
          />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'
import TimeField from './TimeField.vue'
import { durationLabel } from '../lib/helpers.js'

const props = defineProps({
  exam: { type: Object, required: true },
  index: { type: Number, default: 0 },
  last: { type: Boolean, default: false },
  errors: { type: Object, default: () => ({}) }
})
defineEmits(['move', 'remove'])

const hasError = computed(() => !!(props.errors.name || props.errors.start || props.errors.end))
const duration = computed(() => durationLabel(props.exam))
</script>

<style scoped>
.exam-item {
  position: relative;
}
.exam-item--error {
  border-color: rgb(var(--v-theme-error)) !important;
}
.exam-item__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 4px 16px;
}
.exam-item__idx {
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.4px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
</style>
