const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
const OSRM = 'https://router.project-osrm.org/route/v1/driving'\nlet lastOsrmRequestAt = 0

export async function findKenyanPlace(query, signal) {
  const value = String(query || '').trim()
  if (value.length < 3) throw new Error('Enter at least 3 characters for a place or street.')
  const url = new URL(NOMINATIM)
  url.search = new URLSearchParams({
    q: value,
    format: 'jsonv2',
    countrycodes: 'ke',
    addressdetails: '1',
    limit: '5'
  }).toString()
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Kenya place search is temporarily unavailable. Try again shortly.')
  const results = await response.json()
  if (!results.length) throw new Error('No matching place found in Kenya. Try adding the town, estate or county.')
  return results.map(item => ({
    name: item.name || item.display_name.split(',')[0],
    label: item.display_name,
    lat: Number(item.lat),
    lon: Number(item.lon),
    type: item.type,
    address: item.address || {}
  }))
}

export function describeManeuver(step) {
  const type = step.maneuver?.type || 'continue'
  const modifier = step.maneuver?.modifier
  const road = step.name ? ` onto ${step.name}` : ''
  const phrases = {
    depart: 'Start',
    arrive: 'Arrive at your destination',
    turn: ({ left: 'Turn left', right: 'Turn right', straight: 'Continue straight', 'slight left': 'Bear left', 'slight right': 'Bear right', 'sharp left': 'Turn sharply left', 'sharp right': 'Turn sharply right', uturn: 'Make a U-turn' })[modifier] || 'Turn',
    continue: 'Continue',
    merge: 'Merge',
    fork: ({ left: 'Keep left at the fork', right: 'Keep right at the fork' })[modifier] || 'Follow the fork',
    'on ramp': 'Take the ramp',
    'off ramp': 'Take the exit ramp',
    roundabout: 'Enter the roundabout',
    'roundabout turn': 'At the roundabout, turn',
    'roundabout exit': 'Take the roundabout exit',
    rotary: 'Enter the rotary',
    notification: 'Road information'
  }
  const phrase = phrases[type] || 'Continue'
  if (type === 'turn' && !modifier) return `${phrase}${road}`
  return `${phrase}${road}`
}

export async function buildKenyanRoute(from, to, signal) {\n  const pause = Math.max(0, 1100 - (Date.now() - lastOsrmRequestAt))\n  if (pause) await new Promise(resolve => setTimeout(resolve, pause))\n  lastOsrmRequestAt = Date.now()
  const url = `${OSRM}/${from.lon},${from.lat};${to.lon},${to.lat}`
  const params = new URLSearchParams({ overview: 'full', geometries: 'geojson', steps: 'true', alternatives: 'false' })
  const response = await fetch(`${url}?${params}`, { signal })
  if (!response.ok) throw new Error('The road-routing service is unavailable. Please retry.')
  const payload = await response.json()
  if (payload.code !== 'Ok' || !payload.routes?.length) {
    throw new Error('No drivable route was returned for these locations.')
  }
  const route = payload.routes[0]
  return {
    distanceKm: route.distance / 1000,
    durationMinutes: route.duration / 60,
    geometry: route.geometry,
    steps: route.legs.flatMap(leg => leg.steps).map(step => ({
      instruction: describeManeuver(step),
      distanceKm: step.distance / 1000,
      durationMinutes: step.duration / 60,
      maneuver: step.maneuver?.type || 'continue'
    }))
  }
}

export function formatDistance(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

export function formatDuration(minutes) {
  const total = Math.max(1, Math.round(minutes))
  const hours = Math.floor(total / 60)
  const mins = total % 60
  return hours ? `${hours} hr ${mins} min` : `${mins} min`
}
