import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const root = new URL('../', import.meta.url)
export const normalizeName = (name) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export function plainText(html = '') {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', ndash: '–', mdash: '—' }
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (!entity.startsWith('#')) return entities[entity.toLowerCase()] ?? match
      const number = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : Number(entity.slice(1))
      return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : ''
    }).replace(/\s+/g, ' ').trim()
}

export function allowedLicense(license) {
  return /^(?:CC BY(?:-SA)?(?: \d\.\d)?|CC0(?: 1\.0)?|Public domain|Attribution)$/i.test(license.trim())
}

// Uploader fallback is explicitly permitted by the Phase 2 data policy.
export function creditArtist(info, license) {
  return plainText(info.extmetadata?.Artist?.value)
    || (license.toLowerCase() === 'public domain' ? 'Public domain' : plainText(info.user))
}

let lastRequest = 0

async function query(parameters, attempt = 0) {
  // Commons may limit unauthenticated clients; keep requests below ten per minute.
  await delay(Math.max(0, 7000 - (Date.now() - lastRequest)))
  lastRequest = Date.now()
  const url = new URL('https://commons.wikimedia.org/w/api.php')
  url.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...parameters })
  const response = await fetch(url, {
    headers: { 'User-Agent': 'KansaiHeritageMap/1.0 (student project; offline photo metadata import)' },
    signal: AbortSignal.timeout(30000),
  })
  if ((response.status === 429 || response.status >= 500) && attempt < 3) {
    const retryAfter = response.headers.get('retry-after')
    const seconds = Number(retryAfter)
    const wait = retryAfter && Number.isFinite(seconds) ? seconds * 1000 : 60000
    console.warn(`Commons HTTP ${response.status}; retrying after ${Math.max(7000, wait) / 1000}s`)
    await delay(Math.max(7000, wait))
    return query(parameters, attempt + 1)
  }
  if (!response.ok) throw new Error(`Commons HTTP ${response.status}`)
  const data = await response.json()
  if (data.error) throw new Error(`Commons ${data.error.code}: ${data.error.info}`)
  return data
}

export async function resolveTitle(pick, request = query) {
  if (typeof pick.file === 'string' && !pick.category) return `File:${pick.file.replace(/^File:/i, '')}`
  if (typeof pick.category !== 'string' || pick.file) throw new Error('Expected exactly one file or category')
  let continuation = {}
  do {
    const data = await request({ list: 'categorymembers', cmtitle: `Category:${pick.category.replace(/^Category:/i, '')}`,
      cmtype: 'file', cmlimit: '500', cmsort: 'sortkey', cmdir: 'asc', ...continuation })
    const first = data.query.categorymembers.find((member) => /\.jpe?g$/i.test(member.title))
    if (first) return first.title
    continuation = data.continue
  } while (continuation)
  throw new Error('Category contains no JPEG files')
}

export async function main() {
  const { picks } = JSON.parse(await readFile(new URL('docs/photo-picks.json', root), 'utf8'))
  const data = JSON.parse(await readFile(new URL('src/data/sites.geojson', root), 'utf8'))
  const report = { photosFilled: 0, licenceRejects: [], unmatchedPicks: [], unmatchedFeatures: [], errors: [], files: [] }
  const byName = new Map()
  for (const feature of data.features) {
    const key = normalizeName(feature.properties.name_en)
    if (byName.has(key)) throw new Error(`Ambiguous feature name: ${key}`)
    byName.set(key, feature)
  }
  const matched = new Set()
  for (const [name, pick] of Object.entries(picks)) {
    const key = normalizeName(name)
    const feature = byName.get(key)
    if (!feature) { report.unmatchedPicks.push(name); continue }
    if (matched.has(key)) throw new Error(`Duplicate normalized pick: ${name}`)
    matched.add(key)
    const properties = feature.properties
    properties.image_url = properties.image_credit = properties.image_source_page = null
    try {
      const title = await resolveTitle(pick)
      const result = await query({ titles: title, redirects: '1', prop: 'imageinfo', iiprop: 'url|extmetadata|user', iiurlwidth: '800' })
      const page = result.query.pages[0]
      const info = page.imageinfo?.[0]
      if (!info) throw new Error(`No image metadata for ${title}`)
      const license = plainText(info.extmetadata?.LicenseShortName?.value)
      if (!allowedLicense(license)) {
        report.licenceRejects.push({ name, title: page.title, license: license || '(missing)' })
        continue
      }
      const artist = creditArtist(info, license)
      if (!artist || !info.thumburl || !info.descriptionurl) throw new Error(`Incomplete metadata for ${title}: ${[!artist && 'Artist', !info.thumburl && 'thumburl', !info.descriptionurl && 'descriptionurl'].filter(Boolean).join(', ')}`)
      properties.image_url = info.thumburl
      properties.image_credit = `${artist} · ${license}`
      properties.image_source_page = info.descriptionurl
      report.files.push({ name, title: page.title, license, thumbnailWidth: info.thumbwidth })
      console.log(`Filled: ${name}`)
    } catch (error) {
      report.errors.push({ name, message: error.message })
      console.warn(`${name}: ${error.message}`)
    }
  }
  report.unmatchedFeatures = data.features.filter((feature) => !matched.has(normalizeName(feature.properties.name_en)))
    .map((feature) => feature.properties.name_en)
  report.photosFilled = data.features.filter((feature) => feature.properties.image_url !== null).length
  await writeFile(new URL('src/data/sites.geojson', root), `${JSON.stringify(data, null, 2)}\n`)
  await writeFile(new URL('docs/photo-fetch-report.json', root), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify(report, null, 2))
  if (report.errors.length || report.unmatchedPicks.length || report.unmatchedFeatures.length) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1 })
}
