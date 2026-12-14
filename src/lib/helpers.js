import { parseDateTime, isoToDateParts, toInputText, pad } from './timeParse.js'

export const LS_KEY = 'localExamConfig'

/* ---------- base64url（分享链接用，与看板 utils.js 的 decodeShareConfig 对称） ---------- */

export function b64urlEncode(str) {
    const bytes = new TextEncoder().encode(str)
    let bin = ''
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function b64urlDecode(s) {
    let v = String(s || '').replace(/-/g, '+').replace(/_/g, '/')
    while (v.length % 4) v += '='
    const bin = atob(v)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new TextDecoder('utf-8').decode(bytes)
}

/* ---------- 配置对象 <-> 编辑器状态 ---------- */

export function normalizeExam(raw) {
    raw = raw || {}
    const item = {
        name: raw.name == null ? '' : String(raw.name),
        startText: toInputText(raw.start),
        endText: toInputText(raw.end),
        alertTime: raw.alertTime == null ? 15 : Number(raw.alertTime)
    }
    // 保留未知字段（materials 等），保存时不丢
    for (const k of Object.keys(raw)) {
        if (['name', 'start', 'end', 'alertTime'].includes(k)) continue
        item[k] = raw[k]
    }
    return item
}

export function fromConfig(data) {
    data = data || {}
    const state = {
        examName: data.examName || '',
        message: data.message || '',
        room: data.room || '',
        exams: (Array.isArray(data.examInfos) ? data.examInfos : []).map(normalizeExam),
        extra: {}
    }
    for (const k of Object.keys(data)) {
        if (['examName', 'message', 'room', 'examInfos'].includes(k)) continue
        state.extra[k] = data[k]
    }
    return state
}

export function buildConfig(state) {
    const out = { ...state.extra }
    out.examName = state.examName
    out.message = state.message
    if (state.room) out.room = state.room
    let cursor = null
    out.examInfos = state.exams.map((it) => {
        const st = parseDateTime(it.startText, cursor)
        if (st.ok) cursor = isoToDateParts(st.iso)
        const en = parseDateTime(it.endText, cursor)
        if (en.ok) cursor = isoToDateParts(en.iso)
        const item = {}
        for (const k of Object.keys(it)) {
            if (k === 'startText' || k === 'endText') continue
            item[k] = it[k]
        }
        item.name = String(it.name || '').trim()
        item.start = st.ok ? st.iso : String(it.startText || '').trim()
        item.end = en.ok ? en.iso : String(it.endText || '').trim()
        item.alertTime = (it.alertTime === '' || it.alertTime == null) ? 15 : Number(it.alertTime)
        return item
    })
    return out
}

/* ---------- 校验 ---------- */

// 返回 { [index]: { name?, start?, end? } }
export function validateExams(exams) {
    const errors = {}
    let cursor = null
    exams.forEach((it, i) => {
        const e = {}
        if (!String(it.name || '').trim()) e.name = '科目不能为空'

        const st = parseDateTime(it.startText, cursor)
        if (!st.ok) e.start = st.err
        else cursor = isoToDateParts(st.iso)

        const en = parseDateTime(it.endText, cursor || (st.ok ? isoToDateParts(st.iso) : null))
        if (!en.ok) e.end = en.err
        else if (st.ok && new Date(en.iso) <= new Date(st.iso)) e.end = '结束时间必须晚于开始时间'
        if (en.ok) cursor = isoToDateParts(en.iso)

        if (Object.keys(e).length) errors[i] = e
    })
    return errors
}

/* ---------- 考试时长（展示用） ---------- */

export function durationLabel(item) {
    const st = parseDateTime(item.startText, null)
    if (!st.ok) return ''
    const en = parseDateTime(item.endText, isoToDateParts(st.iso))
    if (!en.ok) return ''
    const mins = Math.round((new Date(en.iso) - new Date(st.iso)) / 60000)
    if (mins <= 0) return ''
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return h ? (m ? h + ' 小时 ' + m + ' 分' : h + ' 小时') : m + ' 分钟'
}

/* ---------- 读写 ---------- */

export function loadLocal() {
    try {
        const raw = localStorage.getItem(LS_KEY)
        return raw ? JSON.parse(raw) : null
    } catch (e) {
        return null
    }
}

export function saveLocal(cfg) {
    localStorage.setItem(LS_KEY, JSON.stringify(cfg))
}

export function clearLocal() {
    localStorage.removeItem(LS_KEY)
}

export function configFromQuery(search) {
    const m = String(search || '').match(/[?&]config=([^&]+)/)
    if (!m) return null
    try {
        return JSON.parse(b64urlDecode(decodeURIComponent(m[1])))
    } catch (e) {
        return null
    }
}

export function shareLink(cfg, href) {
    const enc = b64urlEncode(JSON.stringify(cfg))
    if (/\/edit\/[^/]*$/.test(href)) return href.replace(/\/edit\/[^/]*$/, '/exam/?config=') + enc
    return new URL('../exam/?config=' + enc, href).href
}

export { parseDateTime, isoToDateParts, toInputText, pad }
