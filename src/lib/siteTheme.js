/* 站点主题：存在 localStorage，作用于除 exam/ 之外的所有页面。
 * 只记录两件事：亮暗模式、主色。
 */
export const THEME_KEY = 'siteTheme'

export const PRESET_COLORS = [
  { name: '蓝', value: '#1976D2' },
  { name: '靛', value: '#3F51B5' },
  { name: '青', value: '#00897B' },
  { name: '绿', value: '#2E7D32' },
  { name: '琥珀', value: '#EF6C00' },
  { name: '红', value: '#C62828' },
  { name: '紫', value: '#6A1B9A' },
  { name: '灰蓝', value: '#455A64' }
]

export function loadTheme() {
  try {
    const raw = localStorage.getItem(THEME_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch (e) {
    return {}
  }
}

export function saveTheme(patch) {
  const next = { ...loadTheme(), ...patch }
  localStorage.setItem(THEME_KEY, JSON.stringify(next))
  return next
}

export function clearTheme() {
  localStorage.removeItem(THEME_KEY)
}

export function systemPrefersDark() {
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
}

/* 深色模式下同一个主色会偏暗，往白色方向提一点 */
export function lighten(hex, ratio) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim())
  if (!m) return hex
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const mix = (c) => Math.round(c + (255 - c) * ratio)
  return '#' + [mix(r), mix(g), mix(b)].map((v) => v.toString(16).padStart(2, '0')).join('')
}

/* 根据配置算出这个页面该用浅色还是深色，以及主色 */
export function resolveThemeOptions(query = '') {
  const saved = loadTheme()
  const q = new URLSearchParams(query).get('theme')
  let mode = saved.mode || 'system'
  if (q === 'dark' || q === 'light') mode = q
  const dark = mode === 'dark' || (mode === 'system' && systemPrefersDark())
  const primary = saved.primary || ''
  return {
    dark,
    primary,
    darkPrimary: primary ? lighten(primary, dark ? 0.42 : 0) : ''
  }
}
