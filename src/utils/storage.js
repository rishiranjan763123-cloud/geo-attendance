import { STORAGE_KEYS } from '../config.js'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch (e) {
    console.error('storage read error', e)
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('storage write error', e)
  }
}

// ---- Office location ----
export function getOffice() {
  return read(STORAGE_KEYS.OFFICE, null)
}
export function setOffice(office) {
  write(STORAGE_KEYS.OFFICE, office)
}
export function clearOffice() {
  localStorage.removeItem(STORAGE_KEYS.OFFICE)
}

// ---- Employee ----
export function getEmployee() {
  return read(STORAGE_KEYS.EMPLOYEE, null)
}
export function setEmployee(emp) {
  write(STORAGE_KEYS.EMPLOYEE, emp)
}

// ---- Sessions / history ----
export function getSessions() {
  return read(STORAGE_KEYS.SESSIONS, [])
}

export function saveSession(session) {
  const sessions = getSessions()
  const idx = sessions.findIndex((s) => s.id === session.id)
  if (idx >= 0) {
    sessions[idx] = session
  } else {
    sessions.push(session)
  }
  write(STORAGE_KEYS.SESSIONS, sessions)
}