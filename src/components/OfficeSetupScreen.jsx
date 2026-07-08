import { useState } from 'react'
import { getCurrentPosition } from '../utils/geo.js'
import { RANGE_METERS } from '../config.js'

export default function OfficeSetupScreen({ onSaved }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [manualLat, setManualLat] = useState('')
  const [manualLng, setManualLng] = useState('')
  const [preview, setPreview] = useState(null)

  async function useCurrentAsOffice() {
    setError('')
    setLoading(true)
    try {
      const pos = await getCurrentPosition()
      setPreview(pos)
    } catch (err) {
      setError('Location access allow karein, tabhi office location set ho payegi. (' + err.message + ')')
    } finally {
      setLoading(false)
    }
  }

  function useManual() {
    const lat = parseFloat(manualLat)
    const lng = parseFloat(manualLng)
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setError('Valid latitude/longitude daalein')
      return
    }
    setPreview({ lat, lng, accuracy: 0 })
  }

  function confirmSave() {
    onSaved({ lat: preview.lat, lng: preview.lng, savedAt: Date.now() })
  }

  return (
    <div className="card center-card">
      <h2>Office Location Set Karein</h2>
      <p className="muted">
        Yeh location hardcoded nahi hai — aap (ya interviewer) jahan bhi ho, wahi office point ban sakta hai.
        Employee ko is point ke {RANGE_METERS}m ke andar hona chahiye check-in ke liye.
      </p>

      <button className="btn primary" onClick={useCurrentAsOffice} disabled={loading}>
        {loading ? 'Fetching location...' : '📍 Use My Current Location as Office'}
      </button>

      <div className="divider">or manually enter</div>

      <div className="form">
        <label>Latitude</label>
        <input value={manualLat} onChange={(e) => setManualLat(e.target.value)} placeholder="e.g. 19.0760" />
        <label>Longitude</label>
        <input value={manualLng} onChange={(e) => setManualLng(e.target.value)} placeholder="e.g. 72.8777" />
        <button className="btn ghost" onClick={useManual}>
          Use Manual Coordinates
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {preview && (
        <div className="preview-box">
          <p>
            Office lat: {preview.lat.toFixed(6)}, lng: {preview.lng.toFixed(6)}
          </p>
          <button className="btn primary" onClick={confirmSave}>
            Confirm & Save Office Location
          </button>
        </div>
      )}
    </div>
  )
}