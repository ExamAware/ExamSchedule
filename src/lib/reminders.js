/* 提醒调度
 * 旧实现维护一个按时间排序的队列，每秒 shift 一次；页面卡顿就会漏播，
 * 而且 stop() 用一个全局 isStopped 标志，会把正在播的内容一起掐掉。
 * 这里改成：预先算出所有触发点（带唯一 key），每次 tick 比较时间戳，
 * 触发过的记入 Set，不依赖队列顺序。
 */

export const CONDITIONS = [
  { value: 'beforeStart', title: '距开考还有', unit: '分钟' },
  { value: 'beforeEnd', title: '距结束还有', unit: '分钟' },
  { value: 'afterEnd', title: '考试结束后', unit: '分钟' },
  { value: 'start', title: '考试开始时', unit: '' },
  { value: 'end', title: '考试结束时', unit: '' },
  { value: 'atTime', title: '指定时间', unit: '' }
]

function offsetMinutes(condition, value) {
  const n = Number(value) || 0
  if (condition === 'beforeStart') return -n
  if (condition === 'beforeEnd') return -n
  if (condition === 'afterEnd') return n
  return 0
}

/**
 * 展开成触发点列表。每场考试 × 每条规则。
 * 返回 [{ key, at, audio, label }]
 */
export function buildTriggers(reminders, examInfos) {
  const out = []
  const list = Array.isArray(examInfos) ? examInfos : []

  for (const r of reminders || []) {
    if (!r || !r.audio) continue

    if (r.condition === 'atTime') {
      const at = new Date(r.time).getTime()
      if (!Number.isFinite(at)) continue
      out.push({
        key: `at|${r.time}|${r.audio}`,
        at,
        audio: r.audio,
        label: '指定时间'
      })
      continue
    }

    for (const exam of list) {
      const start = new Date(exam.start).getTime()
      const end = new Date(exam.end).getTime()
      if (!Number.isFinite(start) || !Number.isFinite(end)) continue

      let at
      if (r.condition === 'start') at = start
      else if (r.condition === 'end') at = end
      else at = (r.condition === 'beforeStart' ? start : end) + offsetMinutes(r.condition, r.time) * 60000

      out.push({
        key: `${exam.start}|${r.condition}|${r.time}|${r.audio}`,
        at,
        audio: r.audio,
        label: `${exam.name} · ${r.condition}`
      })
    }
  }

  return out.sort((a, b) => a.at - b.at)
}

/**
 * 挑出该响的提醒。
 * 只有「刚过去 60 秒内」的才播，避免页面长时间关闭后一次补播一堆。
 */
export function dueTriggers(triggers, fired, nowMs, windowMs = 60000) {
  const due = []
  for (const t of triggers) {
    if (fired.has(t.key)) continue
    if (nowMs >= t.at && nowMs - t.at < windowMs) due.push(t)
  }
  return due
}

export function normalizeReminders(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((r) => r && typeof r === 'object')
    .map((r) => ({
      condition: r.condition || 'beforeEnd',
      time: r.time == null ? 15 : String(r.time),
      audio: r.audio || ''
    }))
}

export function conditionTitle(value) {
  const hit = CONDITIONS.find((c) => c.value === value)
  return hit ? hit.title : value
}
