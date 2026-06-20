export function formatDateRange(checkIn, checkOut, lang) {
  if (!checkOut || checkOut === checkIn) return checkIn || ''
  const d1 = new Date(checkIn + 'T12:00:00')
  const d2 = new Date(checkOut + 'T12:00:00')
  const nights = Math.round((d2 - d1) / 86400000)
  const fmt = d => d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric' })
  const nightStr = lang === 'zh' ? `${nights}晚` : `${nights}N`
  return `${fmt(d1)} – ${fmt(d2)} · ${nightStr}`
}
