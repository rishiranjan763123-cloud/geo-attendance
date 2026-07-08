import { useState } from 'react'
import { getSessions } from '../utils/storage.js'
import { formatDate, formatTime, formatHMS } from '../utils/format.js'

export default function HistoryScreen({ onBack }) {
  const [sessions] = useState(() => getSessions().slice().reverse())
  const [openId, setOpenId] = useState(null)

  return (
    <div className="card">
      <h2>Attendance History</h2>
      <button className="btn ghost" onClick={onBack}>
        ← Back
      </button>

      {sessions.length === 0 && <p className="muted">Koi history nahi mili.</p>}

      {sessions.map((s) => {
        const worked = s.checkoutTime
          ? Math.max(0, Math.floor((s.checkoutTime - s.checkinTime) / 1000) - s.totalBreakSeconds)
          : null
        const isOpen = openId === s.id
        return (
          <div key={s.id} className="history-item">
            <div className="history-summary" onClick={() => setOpenId(isOpen ? null : s.id)}>
              <div>
                <strong>{s.employeeName}</strong> — {formatDate(s.checkinTime)}
              </div>
              <div>
                {formatTime(s.checkinTime)} → {s.checkoutTime ? formatTime(s.checkoutTime) : 'ongoing'}
              </div>
              <div>{worked != null ? formatHMS(worked) : '--'}</div>
            </div>
            {isOpen && (
              <div className="history-details">
                <div className="face-thumbs">
                  {Object.entries(s.faceCaptures || {}).map(([key, src]) => (
                    <div key={key} className="thumb-box small">
                      <img src={src} alt={key} />
                      <div className="muted">{key}</div>
                    </div>
                  ))}
                </div>

                <h4>Website / Tool Usage</h4>
                <div className="log-list">
                  {(s.siteUsage || []).length === 0 && (
                    <p className="muted">Koi site usage nahi mili.</p>
                  )}
                  {(s.siteUsage || []).map((site, i) => {
                    const dur = Math.floor(
                      ((site.end || s.checkoutTime || Date.now()) - site.start) / 1000
                    )
                    return (
                      <div key={i} className="log-item">
                        <span className="log-time">{formatTime(site.start)}</span>
                        <span>
                          {site.name} ({formatHMS(dur)})
                        </span>
                      </div>
                    )
                  })}
                </div>

                <h4>Full Activity Log</h4>
                <div className="log-list">
                  {s.logs.map((l, i) => (
                    <div key={i} className="log-item">
                      <span className="log-time">{formatTime(l.ts)}</span>
                      <span>{l.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}