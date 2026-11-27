import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { distanceKm, nearbySites } from '../src/lib/nearbySites.ts'

const features = JSON.parse(readFileSync(new URL('../src/data/sites.geojson', import.meta.url), 'utf8')).features
const site = (id) => features.find((feature) => feature.properties.id === id)

test('Haversine distance is zero for the same point and symmetric', () => {
  const a = [135.5, 34.8]
  const b = [135.6, 34.9]
  assert.equal(distanceKm(a, a), 0)
  assert.ok(Math.abs(distanceKm(a, b) - distanceKm(b, a)) < 1e-10)
  assert.ok(distanceKm(a, b) > 14 && distanceKm(a, b) < 15)
})

test('radius includes its boundary and excludes the origin and farther points', () => {
  const origin = site('kamigamo-shrine')
  const candidate = site('shimogamo-shrine')
  const boundary = distanceKm(origin.geometry.coordinates, candidate.geometry.coordinates)
  const pair = [origin, candidate]
  assert.deepEqual(nearbySites(origin, pair, boundary).map((result) => result.site.properties.id), [candidate.properties.id])
  assert.deepEqual(nearbySites(origin, pair, boundary - 0.0001), [])
})

test('results sort by distance and then name across cities and listings', () => {
  const origin = site('kamigamo-shrine')
  const atSamePoint = (name, id) => ({ ...origin, properties: { ...origin.properties, id, name_en: name } })
  const farther = site('todai-ji')
  const results = nearbySites(origin, [farther, atSamePoint('Z site', 'z'), atSamePoint('A site', 'a'), origin], 100)
  assert.deepEqual(results.map((result) => result.site.properties.id), ['a', 'z', farther.properties.id])
})

test('unverified forest point is included and flagged from either direction', () => {
  const forest = site('kasugayama-primeval-forest')
  const shrine = site('kasuga-taisha')
  assert.equal(forest.properties.coords_verified, false)
  assert.equal(nearbySites(shrine, [forest], 10)[0].hasUnverifiedPoint, true)
  assert.equal(nearbySites(forest, [shrine], 10)[0].hasUnverifiedPoint, true)
})
