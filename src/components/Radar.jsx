import { RANGE_METERS } from '../config.js'

export default function Radar({ distance, inRange }) {
  const pct = distance == null ? 1 : Math.min(distance / RANGE_METERS, 1.4)
  const dotRadius = Math.min(pct, 1) * 90
  const angle = 45
  const rad = (angle * Math.PI) / 180
  const dotX = 100 + dotRadius * Math.cos(rad)
  const dotY = 100 + dotRadius * Math.sin(rad)

  return (
    <div className="radar-wrap">
      <svg viewBox="0 0 200 200" width="220" height="220">
        <circle cx="100" cy="100" r="95" className={`radar-ring ${inRange ? 'in' : 'out'}`} />
        <circle cx="100" cy="100" r="65" className="radar-ring faint" />
        <circle cx="100" cy="100" r="35" className="radar-ring faint" />
        <circle cx="100" cy="100" r="4" className="radar-center" />
        <circle cx={dotX} cy={dotY} r="7" className={`radar-dot ${inRange ? 'in' : 'out'}`} />
      </svg>
      <div className="radar-label">
        <div className={`badge ${inRange ? 'ok' : 'bad'}`}>
          {inRange ? 'IN RANGE' : 'OUT OF RANGE'}
        </div>
        <div className="distance-text">
          {distance == null ? 'Locating...' : `${Math.round(distance)} m from office`}
        </div>
      </div>
    </div>
  )
}