<template>
  <svg
    class="analog"
    :width="size"
    :height="size"
    :style="{ color }"
    viewBox="0 0 200 200"
    role="img"
    :aria-label="label"
  >
    <!-- 表盘 -->
    <circle cx="100" cy="100" r="92" class="dial" />
    <circle cx="100" cy="100" r="92" class="dial-ring" />

    <!-- 刻度数字 -->
    <g v-if="showTickLabels" class="tick-labels">
      <text
        v-for="h in 12"
        :key="h"
        :x="labelPos(h).x"
        :y="labelPos(h).y"
        text-anchor="middle"
        dominant-baseline="central"
      >{{ h }}</text>
    </g>

    <!-- 刻度 -->
    <g class="ticks">
      <line
        v-for="t in ticks"
        :key="t.i"
        :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
        :class="t.major ? 'tick tick-major' : 'tick'"
      />
    </g>

    <!-- 指针 -->
    <line x1="100" y1="100" :x2="hourEnd.x" :y2="hourEnd.y" class="hand hand-hour" />
    <line x1="100" y1="100" :x2="minuteEnd.x" :y2="minuteEnd.y" class="hand hand-minute" />
    <line v-if="showSeconds" x1="100" y1="100" :x2="secondEnd.x" :y2="secondEnd.y" class="hand hand-second" />
    <circle cx="100" cy="100" r="5" class="pin" />
    <circle cx="100" cy="100" r="2" class="pin-inner" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  now: { type: Date, required: true },
  size: { type: Number, default: 360 },
  color: { type: String, default: 'currentColor' },
  showSeconds: { type: Boolean, default: true },
  showTickLabels: { type: Boolean, default: true }
})

const label = computed(() => props.now.toLocaleTimeString('zh-CN', { hour12: false }))

// 0 度在 12 点方向，顺时针
function anglePoint(deg, len) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: 100 + Math.cos(rad) * len, y: 100 + Math.sin(rad) * len }
}

const hourAngle = computed(() => {
  const d = props.now
  return ((d.getHours() % 12) + d.getMinutes() / 60) * 30
})
const minuteAngle = computed(() => props.now.getMinutes() * 6 + props.now.getSeconds() * 0.1)
const secondAngle = computed(() => props.now.getSeconds() * 6)

const hourEnd = computed(() => anglePoint(hourAngle.value, 52))
const minuteEnd = computed(() => anglePoint(minuteAngle.value, 76))
const secondEnd = computed(() => anglePoint(secondAngle.value, 84))

// 1-12 的数字摆在内圈
function labelPos(h) {
  return anglePoint(h * 30, 66)
}

const ticks = computed(() => {
  const out = []
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0
    const a = anglePoint(i * 6, major ? 78 : 83)
    const b = anglePoint(i * 6, 88)
    out.push({ i, major, x1: a.x, y1: a.y, x2: b.x, y2: b.y })
  }
  return out
})
</script>

<style scoped>
.analog {
  display: block;
  margin: 0 auto;
  max-width: 100%;
  max-height: calc(100vh - 210px);
  width: auto;
  height: auto;
}
.dial {
  fill: rgba(var(--v-theme-on-surface), 0.03);
}
.dial-ring {
  fill: none;
  stroke: rgba(var(--v-theme-on-surface), 0.16);
  stroke-width: 2;
}
.tick {
  stroke: rgba(var(--v-theme-on-surface), 0.25);
  stroke-width: 1.2;
  stroke-linecap: round;
}
.tick-major {
  stroke: rgba(var(--v-theme-on-surface), 0.5);
  stroke-width: 2.2;
}
.tick-labels text {
  font-size: 13px;
  font-weight: 500;
  fill: rgba(var(--v-theme-on-surface), 0.62);
  font-family: 'Roboto', system-ui, sans-serif;
}
.hand {
  stroke-linecap: round;
}
.hand-hour {
  stroke: currentColor;
  stroke-width: 6;
}
.hand-minute {
  stroke: currentColor;
  stroke-width: 4;
}
.hand-second {
  stroke: currentColor;
  stroke-width: 2;
  opacity: .55;
}
.pin {
  fill: currentColor;
}
.pin-inner {
  fill: rgb(var(--v-theme-surface));
}
</style>
