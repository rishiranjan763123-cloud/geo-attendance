import { formatHMS, formatDateTime } from '../utils/format.js'

export default function SummaryScreen({ session, onNewSession, onHistory }) {
  const workedSeconds = Math.max(
    0,
    Math.floor((session.checkoutTime - session.checkinTime) / 1000) - session.totalBreakSeconds
  )

  return (
    <div className="card center-card">
      <h2>Day Summary</h2>

      <div className="stat-row">
        <div className="stat">
          <div className="stat-label">Check-in</div>
          <div className="stat-value">{formatDateTime(session.checkinTime)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Checkout</div>
          <div className="stat-value">{formatDateTime(session.checkoutTime)}</div>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat">
          <div className="stat-label">Total Work</div>
          <div className="stat-value big">{formatHMS(workedSeconds)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Total Break</div>
          <div className="stat-value">{formatHMS(session.totalBreakSeconds)}</div>
        </div>
      </div>

      <div className="face-thumbs">
        {Object.entries(session.faceCaptures || {}).map(([key, src]) => (
          <div key={key} className="thumb-box">
            <img src={src} alt={key} />
            <div className="muted">{key}</div>
          </div>
        ))}
      </div>

      <h3>Website / Tool Usage</h3>
      <div className="log-list">
        {(session.siteUsage || []).length === 0 && (
          <p className="muted">Koi site usage log nahi mili.</p>
        )}
        {(session.siteUsage || []).map((s, i) => {
          const dur = Math.floor(((s.end || session.checkoutTime) - s.start) / 1000)
          return (
            <div key={i} className="log-item">
              <span className="log-time">{new Date(s.start).toLocaleTimeString()}</span>
              <span>
                {s.name} ({formatHMS(dur)})
              </span>
            </div>
          )
        })}
      </div>

      <h3>Full Log ({session.logs.length} entries)</h3>
      <div className="log-list">
        {session.logs.map((l, i) => (
          <div key={i} className="log-item">
            <span className="log-time">{new Date(l.ts).toLocaleTimeString()}</span>
            <span>{l.text}</span>
          </div>
        ))}
      </div>

      <div className="btn-row">
        <button className="btn primary" onClick={onNewSession}>
          Start New Session
        </button>
        <button className="btn ghost" onClick={onHistory}>
          View History
        </button>
      </div>
    </div>
  )
}