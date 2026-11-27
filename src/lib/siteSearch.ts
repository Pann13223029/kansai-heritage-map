import type { City, SiteFeature } from '../types/site'

export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim()
}

export function matchingSites(features: SiteFeature[], city: City | 'all', query: string): SiteFeature[] {
  const needle = normalizeSearch(query)
  return features.filter(({ properties: site }) =>
    (city === 'all' || site.city === city) &&
    (!needle || normalizeSearch(`${site.name_en} ${site.name_ja}`).includes(needle)),
  )
}
