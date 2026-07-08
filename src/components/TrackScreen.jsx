import { useEffect, useRef, useState } from 'react'
import { watchPosition, clearWatch, haversineDistance } from '../utils/geo.js'
import { RANGE_METERS } from '../config.js'
import Radar from './Radar.jsx'

export default function TrackScreen({ office, onCheckedIn }) {
  const [distance, setDistance] = useState(null)
  const [error, setError] = useState('')
  const watchIdRef = useRef(null)
  const lastPosRef = useRef(null)
  const enteredRef = useRef(false)

  useEffect(() => {
    watchIdRef.current = watchPosition(
      (pos) => {
        lastPosRef.current = pos
        const d = haversineDistance(pos.lat, pos.lng, office.lat, office.lng)
        setDistance(d)
        setError('')

        const inRange = d <= RANGE_METERS
        if (inRange && !enteredRef.current) {
          enteredRef.current = true
          clearWatch(watchIdRef.current)
          onCheckedIn({ distance: d, position: pos })
        }
      },
      (err) => {
        setError('Location error: ' + err.message + '. Location permission allow karein.')
      }
    )
    return () => clearWatch(watchIdRef.current)
  }, [office])

  const inRange = distance != null && distance <= RANGE_METERS

  return (
    <div className="card center-card">
      <h2>Check-In</h2>
      <p className="muted">
        Office ke {RANGE_METERS}m range me aate hi face scan turant khul jayega — usme aapko 60 second ke andar scan complete karna hoga.
      </p>

      <Radar distance={distance} inRange={inRange} />

      {!inRange && distance != null && (
        <p className="warn">Aap range se {Math.round(distance - RANGE_METERS)}m door hain.</p>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  )
}