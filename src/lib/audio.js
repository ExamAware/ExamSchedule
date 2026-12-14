/* 音频：清单加载 + 单实例播放
 * 旧实现每次触发都 new Audio，还会互相打断；这里固定一个播放器。
 */
const AUDIO_DIR = '../exam/'

let manifest = null
let player = null

export async function loadManifest() {
  if (manifest) return manifest
  try {
    const res = await fetch('../exam/audio_files.json', { cache: 'no-store' })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    manifest = await res.json()
  } catch (e) {
    manifest = {}
  }
  return manifest
}

export function audioNames() {
  return Object.keys(manifest || {})
}

export function audioSrc(name) {
  const path = (manifest || {})[name]
  return path ? AUDIO_DIR + path : null
}

function ensurePlayer() {
  if (!player) {
    player = new Audio()
    player.preload = 'auto'
  }
  return player
}

export function playAudio(name) {
  const src = audioSrc(name)
  if (!src) return false
  const a = ensurePlayer()
  try {
    a.pause()
    a.currentTime = 0
    a.src = src
    const p = a.play()
    if (p && p.catch) p.catch(() => { /* 浏览器可能拦截自动播放 */ })
    return true
  } catch (e) {
    return false
  }
}

export function stopAudio() {
  if (!player) return
  try {
    player.pause()
    player.currentTime = 0
  } catch (e) { /* 忽略 */ }
}

export function preload(reminders) {
  const used = new Set((reminders || []).map((r) => r.audio).filter(Boolean))
  used.forEach((name) => {
    const src = audioSrc(name)
    if (src) {
      const a = new Audio()
      a.preload = 'auto'
      a.src = src
    }
  })
}
