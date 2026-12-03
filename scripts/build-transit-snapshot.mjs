import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { decodePolyline6, haversineKm, nearestPlatformByGroup, validateSnapshot } from './transit-utils.mjs'

const cacheDir = new URL('../.cache/transit/', import.meta.url)
const reviewed = JSON.parse(await readFile(new URL('../docs/transit-reviewed.json', import.meta.url), 'utf8'))
const siteData = JSON.parse(await readFile(new URL('../src/data/sites.geojson', import.meta.url), 'utf8'))
const siteIds = new Set(siteData.features.map((feature) => feature.properties.id))
const output = new URL('../src/data/transit-snapshot.json', import.meta.url)
const resume = process.argv.includes('--resume')

if (process.argv.includes('--check')) {
  validateSnapshot(JSON.parse(await readFile(output, 'utf8')), siteIds)
  console.log('Transit snapshot is valid.')
  process.exit(0)
}

await mkdir(cacheDir, { recursive: true })
let lastRequestAt = 0
async function cachedJson(url, body) {
  const key = createHash('sha256').update(url + JSON.stringify(body ?? '')).digest('hex')
  const file = join(fileURLToPath(cacheDir), `${key}.json`)
  if (resume) {
    try { return JSON.parse(await readFile(file, 'utf8')) } catch { /* fetch below */ }
  }
  const waitMs = Math.max(0, 1100 - (Date.now() - lastRequestAt))
  if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs))
  lastRequestAt = Date.now()
  const response = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { 'User-Agent': 'KansaiHeritageMap/1.0 (student data maintenance)',
      ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  })
  if (!response.ok) throw new Error(`${response.status} from ${url}`)
  const data = await response.json()
  await writeFile(file, JSON.stringify(data))
  return data
}

async function osmNode(id) {
  const response = await cachedJson(`https://api.openstreetmap.org/api/0.6/node/${id}.json`)
  const node = response.elements?.[0]
  if (node?.type !== 'node' || node.id !== id) throw new Error(`OSM node ${id} missing`)
  return node
}

const nodes = new Map()
const nodeIds = new Set([...reviewed.origins, ...reviewed.stops].map((item) => item.osm_node_id))
for (const stop of reviewed.stops) if (stop.station_osm_node_id) nodeIds.add(stop.station_osm_node_id)
for (const id of nodeIds) {
  nodes.set(id, await osmNode(id))
}
const coordinates = (node) => [node.lon, node.lat]
const location = (node) => ({ lat: node.lat, lon: node.lon })
for (const stop of reviewed.stops) {
  const node = nodes.get(stop.osm_node_id)
  if (stop.mode === 'bus' && node.tags?.highway !== 'bus_stop') throw new Error(`Not a mapped bus stop: ${stop.osm_node_id}`)
  if (stop.mode === 'rail') {
    const station = nodes.get(stop.station_osm_node_id)
    if (!['subway_entrance', 'train_station_entrance'].includes(node.tags?.railway)
      || station?.tags?.railway !== 'station'
      || haversineKm(coordinates(node), coordinates(station)) > 0.5) {
      throw new Error(`Unreviewed rail entrance: ${stop.osm_node_id}`)
    }
  }
}
const snapshot = { generated_at: new Date().toISOString().slice(0, 10),
  osm_data_at: new Date().toISOString().slice(0, 10), stops: [], origins: {} }

for (const entry of reviewed.origins) {
  if (!siteIds.has(entry.site_id)) throw new Error(`Unknown site: ${entry.site_id}`)
  const access = nodes.get(entry.osm_node_id)
  if ((!access.tags?.entrance && access.tags?.barrier !== 'gate')
    || ['private', 'no'].includes(access.tags?.access)
    || access.tags?.foot === 'no') throw new Error(`Unreviewed access point: ${entry.site_id}`)
  const candidates = reviewed.stops.filter((stop) => {
    const node = nodes.get(stop.osm_node_id)
    return haversineKm(coordinates(access), coordinates(node)) <= 10
  })
  if (!candidates.length) throw new Error(`No reviewed stops near ${entry.site_id}`)
  const matrix = await cachedJson('https://valhalla1.openstreetmap.de/sources_to_targets', {
    sources: [location(access)], targets: candidates.map((stop) => location(nodes.get(stop.osm_node_id))),
    costing: 'pedestrian', units: 'kilometers',
  })
  const measured = candidates.map((stop, index) => ({ ...stop,
    distance_km: matrix.sources_to_targets?.[0]?.[index]?.distance ?? Infinity }))
  const groups = nearestPlatformByGroup(measured)
  const chosen = ['rail', 'bus'].flatMap((mode) => groups.filter((stop) => stop.mode === mode && stop.distance_km <= 10).slice(0, 10))
  const links = []
  for (const stop of chosen) {
    const point = nodes.get(stop.osm_node_id)
    const route = await cachedJson('https://valhalla1.openstreetmap.de/route', {
      locations: [location(access), location(point)], costing: 'pedestrian', units: 'kilometers',
    })
    const distance = route.trip?.summary?.length
    const shape = route.trip?.legs?.[0]?.shape
    if (!(distance > 0 && distance <= 10) || typeof shape !== 'string') throw new Error(`Invalid route for ${stop.id}`)
    const stopId = `${entry.site_id}:${stop.group_id}`
    const line = decodePolyline6(shape)
    snapshot.stops.push({ id: stopId, name: stop.name, mode: stop.mode,
      coordinates: coordinates(point), osm_url: `https://www.openstreetmap.org/node/${stop.osm_node_id}` })
    links.push({ stop_id: stopId, distance_km: distance, route: line })
  }
  snapshot.origins[entry.site_id] = { access_point: coordinates(access),
    access_osm_url: `https://www.openstreetmap.org/node/${entry.osm_node_id}`, links }
  console.log(`${entry.site_id}: ${links.length} walking routes`)
}

validateSnapshot(snapshot, siteIds)
const stagedOutput = new URL('../.cache/transit/staged-snapshot.json', import.meta.url)
await writeFile(stagedOutput, `${JSON.stringify(snapshot, null, 2)}\n`)
await rename(stagedOutput, output)
console.log(`Wrote ${output.pathname} with ${snapshot.stops.length} reviewed stops.`)
