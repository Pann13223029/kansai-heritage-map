import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { decodePolyline6, nearestPlatformByGroup, validateSnapshot } from './transit-utils.mjs'
import { selectedRoute, transitResults } from '../src/lib/transit.ts'

const snapshot = JSON.parse(readFileSync(new URL('../src/data/transit-snapshot.json', import.meta.url)))
const siteData = JSON.parse(readFileSync(new URL('../src/data/sites.geojson', import.meta.url)))
const siteIds = new Set(siteData.features.map((site) => site.properties.id))

test('platform grouping keeps the nearest boarding point', () => {
  const candidates = [
    { group_id: 'a', name: 'A', mode: 'bus', distance_km: 1.2 },
    { group_id: 'b', name: 'B', mode: 'bus', distance_km: 0.9 },
    { group_id: 'a', name: 'A', mode: 'bus', distance_km: 0.7 },
    { group_id: 'a', name: 'A Station', mode: 'rail', distance_km: 0.8 },
  ]
  assert.deepEqual(nearestPlatformByGroup(candidates).map((item) => [item.group_id, item.distance_km]),
    [['a', 0.7], ['a', 0.8], ['b', 0.9]])
})

test('radius includes a boundary and sorts each mode by walking distance', () => {
  const fixture = { stops: [
    { id: 'rail-far', name: 'Far', mode: 'rail' },
    { id: 'rail-near', name: 'Near', mode: 'rail' },
    { id: 'bus', name: 'Bus', mode: 'bus' },
  ], origins: { origin: { links: [
    { stop_id: 'rail-far', distance_km: 5, route: [[0, 0], [1, 1]] },
    { stop_id: 'bus', distance_km: 2, route: [[0, 0], [1, 1]] },
    { stop_id: 'rail-near', distance_km: 1, route: [[0, 0], [1, 1]] },
  ] } } }
  assert.deepEqual(transitResults(fixture, 'origin', 5).map((item) => item.stop.id), ['rail-near', 'rail-far', 'bus'])
  assert.deepEqual(transitResults(fixture, 'origin', 5 - 0.0001).map((item) => item.stop.id), ['rail-near', 'bus'])
  assert.deepEqual(transitResults(fixture, 'missing', 10), [])
})

test('route selection returns only the currently visible stop route', () => {
  const results = transitResults(snapshot, 'nijo-castle', 2)
  assert.equal(results.length, 7)
  assert.equal(transitResults(snapshot, 'nijo-castle', 5).length, 15)
  assert.equal(transitResults(snapshot, 'nijo-castle', 10).length, 16)
  assert.equal(transitResults(snapshot, 'nishi-hongan-ji', 2).length, 10)
  assert.equal(transitResults(snapshot, 'nishi-hongan-ji', 5).length, 12)
  assert.equal(transitResults(snapshot, 'ninna-ji', 2).length, 12)
  assert.equal(transitResults(snapshot, 'ninna-ji', 5).length, 15)
  assert.equal(transitResults(snapshot, 'to-ji', 2).length, 10)
  assert.equal(transitResults(snapshot, 'to-ji', 5).length, 12)
  assert.ok(selectedRoute(results, results[0].stop.id)?.route.length > 1)
  assert.equal(selectedRoute(results, 'missing'), null)
  assert.equal(selectedRoute(transitResults(snapshot, 'nijo-castle', 0.1), results[0].stop.id), null)
})

test('checked-in snapshot has reviewed access and valid route geometry', () => {
  assert.doesNotThrow(() => validateSnapshot(snapshot, siteIds))
  assert.equal(Object.keys(snapshot.origins).length, 5)
  assert.deepEqual(decodePolyline6('??'), [[0, 0]])
  const bad = structuredClone(snapshot)
  bad.origins['nijo-castle'].links[0].route = []
  assert.throws(() => validateSnapshot(bad, siteIds), /Missing route/)
})
