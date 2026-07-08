export function pad(n) {
  return String(n).padStart(2, '0')
}

export function formatMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${pad(m)}:${pad(sec)}`
}

export function formatHMS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${pad(h)}:${pad(m)}:${pad(sec)}`
}

export function formatTime(ts) {
  return ts ? new Date(ts).toLocaleTimeString() : '--'
}

export function formatDate(ts) {
  return ts ? new Date(ts).toLocaleDateString() : '--'
}

export function formatDateTime(ts) {
  return ts ? new Date(ts).toLocaleString() : '--'
}