import { readFile, mkdir, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const requiredText = [
  'id', 'name_en', 'name_ja', 'city', 'listing',
  'description_en', 'description_ja', 'unesco_url',
]
const photoFields = ['image_url', 'image_credit', 'image_source_page']
const cities = new Set(['kyoto', 'nara', 'osaka', 'shiga'])
const errors = []
const ids = new Set()

function validUrl(value, hosts) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && hosts.includes(url.hostname)
  } catch {
    return false
  }
}

// Haversine distance on a spherical Earth, in metres.
function distance([lon1, lat1], [lon2, lat2]) {
  const radians = (degrees) => degrees * Math.PI / 180
  const a = Math.sin(radians(lat2 - lat1) / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2))
    * Math.sin(radians(lon2 - lon1) / 2) ** 2
  return 6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, a)))
}

function validateFeature(feature, index) {
  const label = `Feature ${index + 1}`
  const props = feature?.properties
  if (feature?.type !== 'Feature' || !props || typeof props !== 'object') {
    errors.push(`${label}: expected a Feature with properties`)
    return
  }
  for (const field of requiredText) {
    if (typeof props[field] !== 'string' || !props[field].trim()) {
      errors.push(`${label}: ${field} must be a non-empty string`)
    }
  }
  if (typeof props.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(props.id)) {
    errors.push(`${label}: id must be kebab-case`)
  }
  if (ids.has(props.id)) errors.push(`${label}: duplicate id ${props.id}`)
  ids.add(props.id)
  if (!cities.has(props.city)) errors.push(`${label}: invalid city`)
  if (!Number.isInteger(props.inscribed_year)) errors.push(`${label}: invalid inscribed_year`)
  if (typeof props.coords_verified !== 'boolean') errors.push(`${label}: invalid coords_verified`)
  if (!validUrl(props.unesco_url, ['whc.unesco.org'])) errors.push(`${label}: invalid UNESCO URL`)
  for (const field of photoFields) {
    const emptyCredit = field === 'image_credit' && typeof props.image_url === 'string'
      && (props[field] === null || typeof props[field] === 'string')
    if (!emptyCredit && props[field] !== null && (typeof props[field] !== 'string' || !props[field].trim())) {
      errors.push(`${label}: ${field} must be a non-empty string or null`)
    }
  }
  const hasPhoto = photoFields.some((field) => props[field] != null)
  if (typeof props.image_url === 'string' && (props.image_credit === null
    || (typeof props.image_credit === 'string' && !props.image_credit.trim()))) {
    console.warn(`Warning: ${props.id}: image_url is set but image_credit is empty`)
  }
  if (hasPhoto && !photoFields.every((field) =>
    field === 'image_credit' && typeof props.image_url === 'string'
      ? props[field] === null || typeof props[field] === 'string'
      : typeof props[field] === 'string' && props[field].trim())) {
    errors.push(`${label}: provide all photo fields together or set all to null`)
  }
  if (props.image_url != null && !validUrl(props.image_url, ['upload.wikimedia.org', 'thumb.wikimedia.org', 'commons.wikimedia.org'])) {
    errors.push(`${label}: image_url must be a Wikimedia Commons URL`)
  }
  if (props.image_source_page != null && !validUrl(props.image_source_page, ['commons.wikimedia.org'])) {
    errors.push(`${label}: image_source_page must be a Commons URL`)
  }
  const coordinates = feature.geometry?.coordinates
  if (feature.geometry?.type !== 'Point' || !Array.isArray(coordinates)
    || coordinates.length !== 2 || !coordinates.every(Number.isFinite)) {
    errors.push(`${label}: expected a Point with two finite coordinates`)
    return
  }
  const [lon, lat] = coordinates
  if (lon < 135.2 || lon > 136.2 || lat < 34.3 || lat > 35.3) {
    errors.push(`${label}: point is outside the Kansai box`)
  }
}

async function main() {
  const data = JSON.parse(await readFile(new URL('src/data/sites.geojson', root), 'utf8'))
  if (data?.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
    throw new Error('Expected a GeoJSON FeatureCollection')
  }
  if (data.features.length !== 30) errors.push(`Expected 30 features, found ${data.features.length}`)
  data.features.forEach(validateFeature)
  if (errors.length) throw new Error(errors.join('\n'))

  for (let i = 0; i < data.features.length; i++) {
    for (let j = i + 1; j < data.features.length; j++) {
      const first = data.features[i]
      const second = data.features[j]
      const metres = distance(first.geometry.coordinates, second.geometry.coordinates)
      if (metres < 100) {
        console.warn(`Warning: ${first.properties.id} and ${second.properties.id} are ${metres.toFixed(1)} m apart`)
      }
    }
  }

  const cell = (value) => String(value).replaceAll('|', '\\|').replaceAll(/\r?\n/g, ' ')
  const rows = data.features.map(({ properties: p, geometry }) => {
    const [lon, lat] = geometry.coordinates
    return `| ${cell(p.name_en)} / ${cell(p.name_ja)} | ${p.city} | ${lat} | ${lon} | [Map](https://www.google.com/maps?q=${lat},${lon}) | ${p.coords_verified} | ${p.image_url !== null} |`
  })
  const unverified = data.features.filter((f) => !f.properties.coords_verified).length
  const noPhoto = data.features.filter((f) => f.properties.image_url === null).length
  const report = [
    '# Site data review', '',
    'Generated by `npm run check:data`. Do not edit this table by hand.', '',
    `30 sites; ${unverified} with coords_verified: false; ${noPhoto} with no photo.`, '',
    'Coordinates are site reference points, not entrances or route destinations. See [data sources and review notes](data-sources.md).', '',
    '| Name | City | Latitude | Longitude | Google Maps | coords_verified | has_photo |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows, '',
  ].join('\n')
  await mkdir(new URL('docs/', root), { recursive: true })
  await writeFile(new URL('docs/data-review.md', root), report)
  console.log(`Validated 30 sites. Unverified coordinates: ${unverified}. No photo: ${noPhoto}. Wrote docs/data-review.md.`)
}

main().catch((error) => {
  console.error(`Site validation failed: ${error.message}`)
  process.exitCode = 1
})
