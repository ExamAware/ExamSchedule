/* 考试看板的数据层：加载配置、计算当前状态、按日期分组 */

export const LS_CONFIG = 'localExamConfig'
export const LS_PAPER = 'paperInfo'

function pad(n) { return n < 10 ? '0' + n : '' + n }

export function hm(date) {
  return pad(date.getHours()) + ':' + pad(date.getMinutes())
}

function b64urlDecode(s) {
  let v = String(s || '').replace(/-/g, '+').replace(/_/g, '/')
  while (v.length % 4) v += '='
  const bin = atob(v)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new TextDecoder('utf-8').decode(bytes)
}

function queryParam(search, name) {
  const m = new RegExp('[?&]' + name + '=([^&#]*)').exec(search || '')
  return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null
}

/**
 * 加载优先级：?config= → ?configUrl= → localStorage → exam_config.json
 * 返回 { data, source }
 */
export async function loadConfig(search, baseUrl) {
  const base = baseUrl || window.location.href

  const share = queryParam(search, 'config')
  if (share) {
    const data = JSON.parse(b64urlDecode(share))
    if (!Array.isArray(data.examInfos)) throw new Error('链接里的配置缺少 examInfos')
    return { data, source: 'link' }
  }

  const url = queryParam(search, 'configUrl')
  if (url) {
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) throw new Error('配置文件加载失败')
    return { data: await res.json(), source: 'remote' }
  }

  try {
    const local = localStorage.getItem(LS_CONFIG)
    if (local) return { data: JSON.parse(local), source: 'local' }
  } catch (e) { /* 本地配置坏了就当没有 */ }

  // 页面可能部署在 exam/ 或 exam-next/，两种层级都试一下
  const inNext = window.location.pathname.includes('/exam-next')
  const candidates = inNext
    ? ['../exam/exam_config.json', 'exam_config.json']
    : ['exam_config.json', '../exam/exam_config.json']
  for (const candidate of candidates) {
    try {
      const res = await fetch(new URL(candidate, base), { cache: 'no-store' })
      if (res.ok) return { data: await res.json(), source: 'file' }
    } catch (e) { /* 换下一个 */ }
  }
  throw new Error('获取考试数据失败')
}

/* 试卷张数按场次分开存：{ "科目|开始时间": { paperCount, sheetCount } } */
export function loadPaperInfo() {
  try {
    const raw = localStorage.getItem(LS_PAPER)
    if (!raw) return {}
    const v = JSON.parse(raw)
    // 兼容旧版扁平结构
    if (v && typeof v.paperCount === 'number') return { __default__: v }
    return v && typeof v === 'object' ? v : {}
  } catch (e) {
    return {}
  }
}

export function savePaperInfo(info) {
  try { localStorage.setItem(LS_PAPER, JSON.stringify(info)) } catch (e) { /* 忽略 */ }
}

export function durationText(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return h > 0
    ? `${h}时 ${pad(m)}分 ${pad(s)}秒`
    : `${pad(m)}分 ${pad(s)}秒`
}

/**
 * 计算看板要显示的状态。规则与原来的实现保持一致：
 * - 进行中，最后 15 分钟转「即将结束」
 * - 结束后一分钟内显示「上场科目」
 * - 下一场 15 分钟内转「即将开始」并倒计时
 */
export function computeState(examInfos, now) {
  const list = (examInfos || []).map((e) => ({
    ...e,
    startAt: new Date(e.start),
    endAt: new Date(e.end)
  }))

  let current = null, next = null, last = null
  for (const e of list) {
    if (now >= e.startAt && now <= e.endAt) current = e
    if (!current && !next && now < e.startAt) next = e
    if (now > e.endAt && (!last || e.endAt > last.endAt)) last = e
  }

  const state = {
    current, next, last,
    subject: '',
    timing: '',
    remaining: '',
    status: '',
    statusColor: '',
    remainingColor: '',
    remainingBold: false,
    showPaper: false,
    endingSoon: false
  }

  if (current) {
    state.showPaper = true
    state.subject = `当前科目: ${current.name}`
    state.timing = `起止时间: ${hm(current.startAt)} - ${hm(current.endAt)}`

    const left = current.endAt.getTime() - now.getTime() + 1000
    state.remaining = `剩余时间: ${durationText(left)}`
    state.remainingColor = '#93b4f7'

    const mins = Math.floor(left / 60000)
    if (mins <= 14) {
      state.status = '状态: 即将结束'
      state.statusColor = 'red'
      state.endingSoon = true
    } else {
      state.status = '状态: 进行中'
      state.statusColor = '#5ba838'
    }
    return state
  }

  if (last && now.getTime() < last.endAt.getTime() + 60000) {
    state.subject = `上场科目: ${last.name}`
    state.status = '状态: 已结束'
    state.statusColor = 'red'
    return state
  }

  if (next) {
    state.timing = `起止时间: ${hm(next.startAt)} - ${hm(next.endAt)}`
    const until = next.startAt.getTime() - now.getTime() + 1000

    if (until <= 15 * 60 * 1000) {
      state.showPaper = true
      state.subject = `即将开始: ${next.name}`
      state.remaining = `倒计时: ${durationText(until)}`
      state.remainingColor = 'orange'
      state.remainingBold = true
      state.status = '状态: 即将开始'
      state.statusColor = '#DBA014'
    } else {
      state.subject = `下一场科目: ${next.name}`
      state.status = '状态: 未开始'
      state.statusColor = '#EAEE5B'
    }
    return state
  }

  state.subject = '考试均已结束'
  return state
}

/** 按「日期 + 上午/下午/晚上」分组；科目名里的 "/" 会拆成多行 */
export function groupByDate(examInfos, now) {
  const groups = new Map()

  for (const e of examInfos || []) {
    const start = new Date(e.start)
    const end = new Date(e.end)
    const hour = start.getHours()
    const slot = hour < 12 ? '上午' : (hour < 18 ? '下午' : '晚上')
    const key = `${start.getMonth() + 1}月${start.getDate()}日\n${slot}`
    if (!groups.has(key)) groups.set(key, [])

    let status = '未开始'
    if (now < start) {
      status = now > new Date(start.getTime() - 15 * 60 * 1000) ? '即将开始' : '未开始'
    } else if (now > end) {
      status = '已结束'
    } else {
      status = '进行中'
    }

    const subjects = String(e.name || '').split('/').map((x) => x.trim()).filter(Boolean)
    groups.get(key).push({
      ...e,
      startAt: start,
      endAt: end,
      status,
      subjects: subjects.length ? subjects : [String(e.name || '')]
    })
  }

  return Array.from(groups.entries()).map(([key, items]) => {
    const [date, slot] = key.split('\n')
    const rowspan = items.reduce((acc, it) => acc + it.subjects.length, 0)
    return { date, slot, rowspan, items }
  })
}
