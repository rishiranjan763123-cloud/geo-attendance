export function toRad(deg) {
  return (deg * Math.PI) / 180
}

// Haversine formula - do lat/lng points ke beech distance (meters)
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function getCurrentPosition(
  options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported on this device/browser'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        }),
      (err) => reject(err),
      options
    )
  })
}

export function watchPosition(
  onUpdate,
  onError,
  options = { enableHighAccuracy: true, timeout: 15000, maximumAge: 2000 }
) {
  if (!navigator.geolocation) {
    onError && onError(new Error('Geolocation is not supported'))
    return null
  }
  const id = navigator.geolocation.watchPosition(
    (pos) =>
      onUpdate({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy
      }),
    (err) => onError && onError(err),
    options
  )
  return id
}

export function clearWatch(id) {
  if (id != null && navigator.geolocation) navigator.geolocation.clearWatch(id)
}