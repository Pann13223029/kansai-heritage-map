export function haversineKm(a, b) {
  const radians = (value) => value * Math.PI / 180
  const [lon1, lat1] = a.map(radians)
  const [lon2, lat2] = b.map(radians)
  const half = Math.sin((lat2 - lat1) / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(half)))
}

export function nearestPlatformByGroup(candidates) {
  const groups = new Map()
  for (const candidate of candidates) {
    if (!Number.isFinite(candidate.distance_km)) continue
    const key = `${candidate.mode}:${candidate.group_id}`
    const previous = groups.get(key)
    if (!previous || candidate.distance_km < previous.distance_km) groups.set(key, candidate)
  }
  return [...groups.values()].sort((a, b) => a.distance_km - b.distance_km || a.name.localeCompare(b.name))
}

export function decodePolyline6(shape) {
  const coordinates = []
  let index = 0; let latitude = 0; let longitude = 0
  const next = () => {
    let result = 0; let shift = 0; let byte
    do {
      if (index >= shape.length) throw new Error('Incomplete route shape')
      byte = shape.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    return result & 1 ? ~(result >> 1) : result >> 1
  }
  while (index < shape.length) {
    latitude += next(); longitude += next()
    coordinates.push([longitude / 1e6, latitude / 1e6])
  }
  return coordinates
}

export function validateSnapshot(snapshot, siteIds) {
  if (!snapshot.generated_at || !snapshot.osm_data_at) throw new Error('Missing snapshot date')
  const stops = new Map(snapshot.stops.map((stop) => [stop.id, stop]))
  if (stops.size !== snapshot.stops.length) throw new Error('Duplicate stop ID')
  for (const stop of snapshot.stops) {
    if (!stop.id || !stop.name || !['rail', 'bus'].includes(stop.mode)) throw new Error(`Invalid stop metadata: ${stop.id}`)
  }
  for (const [siteId, origin] of Object.entries(snapshot.origins)) {
    if (!siteIds.has(siteId)) throw new Error(`Unknown site: ${siteId}`)
    if (!origin.access_osm_url.includes('openstreetmap.org/node/')) throw new Error(`Missing access source: ${siteId}`)
    if (!validPoint(origin.access_point)) throw new Error(`Invalid access point: ${siteId}`)
    const counts = { bus: 0, rail: 0 }
    for (const link of origin.links) {
      const stop = stops.get(link.stop_id)
      if (!stop) throw new Error(`Unknown stop: ${link.stop_id}`)
      if (!validPoint(stop.coordinates) || !stop.osm_url.includes('openstreetmap.org/node/')) throw new Error(`Invalid stop: ${link.stop_id}`)
      counts[stop.mode] += 1
      if (counts[stop.mode] > 10) throw new Error(`Too many ${stop.mode} stops for ${siteId}`)
      if (!(link.distance_km > 0 && link.distance_km <= 10)) throw new Error(`Invalid distance: ${link.stop_id}`)
      if (link.distance_km + 0.02 < haversineKm(origin.access_point, stop.coordinates)) throw new Error(`Route shorter than direct distance: ${link.stop_id}`)
      if (!Array.isArray(link.route) || link.route.length < 2) throw new Error(`Missing route: ${link.stop_id}`)
      for (const point of link.route) {
        if (!validPoint(point)) throw new Error(`Invalid route point: ${link.stop_id}`)
      }
      if (haversineKm(origin.access_point, link.route[0]) > 0.15
        || haversineKm(stop.coordinates, link.route.at(-1)) > 0.15) throw new Error(`Route misses access point or stop: ${link.stop_id}`)
    }
  }
}

function validPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
    && point[0] >= 135.2 && point[0] <= 136.2 && point[1] >= 34.3 && point[1] <= 35.3
}
