/* 颜色对比度工具：用户选的颜色在另一种背景上要保持可读 */

function parseHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function toHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
}

// WCAG 相对亮度
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(l1, l2) {
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  return (hi + 0.05) / (lo + 0.05)
}

function mixTo(rgb, target, t) {
  return rgb.map((v, i) => v + (target[i] - v) * t)
}

function isNeutral(rgb) {
  return Math.max(...rgb) - Math.min(...rgb) < 24
}

/**
 * 让颜色在当前背景上保持可读：
 * 中性色（黑白灰）直接换成纯黑或纯白，不混成灰；
 * 有彩度的颜色保留色相，按需提亮或压暗。
 */
export function ensureContrast(hex, dark, minRatio = 4.5) {
  const rgb = parseHex(hex)
  if (!rgb) return hex

  const bgLum = dark ? luminance([18, 18, 18]) : luminance([245, 246, 247])
  if (contrast(luminance(rgb), bgLum) >= minRatio) return toHex(rgb)

  if (isNeutral(rgb)) return dark ? '#FFFFFF' : '#000000'

  const target = dark ? [255, 255, 255] : [0, 0, 0]
  let cur = rgb
  for (let i = 0; i < 12; i++) {
    if (contrast(luminance(cur), bgLum) >= minRatio) return toHex(cur)
    cur = mixTo(cur, target, 0.18)
  }
  return toHex(cur)
}
