import type { Feature, FeatureCollection, Point } from 'geojson'

export type City = 'kyoto' | 'nara' | 'osaka' | 'shiga'

export interface Site {
  id: string
  name_en: string
  name_ja: string
  city: City
  listing: string
  inscribed_year: number
  description_en: string
  description_ja: string
  unesco_url: string
  coords_verified: boolean
  image_url: string | null
  image_credit: string | null
  image_source_page: string | null
}

export type SiteFeature = Feature<Point, Site>
export type SiteCollection = FeatureCollection<Point, Site>
