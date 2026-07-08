import { useEffect, useRef, useState } from 'react'
import { formatHMS, formatTime } from '../utils/format.js'
import { QUICK_SITES } from '../config.js'

export default function WorkingScreen({ session, onUpdateSession, onCheckout }) {
  const [now, setNow] = useState(Date.now())
  const [onBreak, setOnBreak] = useState(false)
  const [siteInput, setSiteInput] = useState('')
  const breakStartRef = useRef(null)

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    function handleVisibility() {
      addLog(document.hidden ? 'Tab/window minimized ya doosri app switch ki gayi' : 'Wapas is tab par aaye')
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [session])

  function addLog(text) {
    const log = { ts: Date.now(), text }
    onUpdateSession({ ...session, logs: [...session.logs, log] })
  }

  // ---- Website/Tool usage tracking ----
  const siteUsage = session.siteUsage || []
  const activeSite = siteUsage.find((s) => s.end == null)

  function startSite(name, openUrl) {
    if (!name.trim()) return
    const nowTs = Date.now()
    let updatedUsage = siteUsage

    // agar pehle se koi site chal rahi hai, usko close karo
    if (activeSite) {
      updatedUsage = updatedUsage.map((s) =>
        s === activeSite ? { ...s, end: nowTs } : s
      )
    }

    const newEntry = { name: name.trim(), start: nowTs, end: null }
    updatedUsage = [...updatedUsage, newEntry]

    onUpdateSession({
      ...session,
      siteUsage: updatedUsage,
      logs: [...session.logs, { ts: nowTs, text: `Started using: ${name.trim()}` }]
    })
    setSiteInput('')

    if (openUrl) window.open(openUrl, '_blank')
  }

  function stopSite() {
    if (!activeSite) return
    const nowTs = Date.now()
    const updatedUsage = siteUsage.map((s) =>
      s === activeSite ? { ...s, end: nowTs } : s
    )
    onUpdateSession({
      ...session,
      siteUsage: updatedUsage,
      logs: [...session.logs, { ts: nowTs, text: `Stopped using: ${activeSite.name}` }]
    })
  }

  function toggleBreak() {
    if (!onBreak) {
      breakStartRef.current = Date.now()
      setOnBreak(true)
      addLog('Break started')
    } else {
      const start = breakStartRef.current
      const end = Date.now()
      const durationSec = Math.round((end - start) / 1000)
      onUpdateSession({
        ...session,
        breaks: [...session.breaks, { start, end }],
        totalBreakSeconds: session.totalBreakSeconds + durationSec,
        logs: [...session.logs, { ts: end, text: `Break ended (${formatHMS(durationSec)})` }]
      })
      setOnBreak(false)
    }
  }

  function checkout() {
    if (onBreak) {
      alert('Pehle break se resume karein, phir checkout karein.')
      return
    }
    // agar koi site abhi active hai to checkout se pehle close kar do
    if (activeSite) stopSite()
    onCheckout()
  }

  const elapsedTotal = Math.floor((now - session.checkinTime) / 1000)
  const workedSeconds = Math.max(0, elapsedTotal - session.totalBreakSeconds)

  return (
    <div className="card">
      <h2>Working...</h2>
      <div className="stat-row">
        <div className="stat">
          <div className="stat-label">Checked in</div>
          <div className="stat-value">{formatTime(session.checkinTime)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Work Time</div>
          <div className="stat-value big">{formatHMS(workedSeconds)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Break Time</div>
          <div className="stat-value">{formatHMS(session.totalBreakSeconds)}</div>
        </div>
      </div>

      <div className="btn-row">
        <button className={`btn ${onBreak ? 'primary' : 'ghost'}`} onClick={toggleBreak}>
          {onBreak ? '▶ Resume from Break' : '⏸ Take a Break'}
        </button>
        <button className="btn danger" onClick={checkout} disabled={onBreak}>
          ⏹ Checkout
        </button>
      </div>

      <h3>Website / Tool Usage</h3>
      <p className="muted">
        Jo bhi website ya tool use kar rahe ho uska naam daalo (ya quick button dabao) — time tracking automatically hogi.
      </p>

      <div className="site-input-row">
        <input
          placeholder="e.g. Excel, Company CRM, Figma..."
          value={siteInput}
          onChange={(e) => setSiteInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && startSite(siteInput)}
        />
        <button className="btn primary" onClick={() => startSite(siteInput)}>
          Start
        </button>
        {activeSite && (
          <button className="btn ghost" onClick={stopSite}>
            Stop Current
          </button>
        )}
      </div>

      <div className="quick-sites">
        {QUICK_SITES.map((s) => (
          <button key={s.name} className="btn ghost small" onClick={() => startSite(s.name, s.url)}>
            {s.name}
          </button>
        ))}
      </div>

      {activeSite && (
        <div className="active-site-box">
          🟢 Currently on: <strong>{activeSite.name}</strong> — since {formatTime(activeSite.start)}
        </div>
      )}

      <div className="site-usage-list">
        {siteUsage.length === 0 && <p className="muted">Abhi tak koi site log nahi hui.</p>}
        {siteUsage
          .slice()
          .reverse()
          .map((s, i) => {
            const dur = Math.floor(((s.end || now) - s.start) / 1000)
            return (
              <div key={i} className="log-item">
                <span className="log-time">{formatTime(s.start)}</span>
                <span>
                  {s.name} {s.end ? `(${formatHMS(dur)})` : '— ongoing'}
                </span>
              </div>
            )
          })}
      </div>

      <h3>Activity Log</h3>
      <div className="log-list">
        {session.logs
          .slice()
          .reverse()
          .map((l, i) => (
            <div key={i} className="log-item">
              <span className="log-time">{formatTime(l.ts)}</span>
              <span>{l.text}</span>
            </div>
          ))}
      </div>
    </div>
  )
}