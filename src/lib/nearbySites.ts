import type { SiteFeature } from '../types/site'

export interface NearbySite {
  site: SiteFeature
  distanceKm: number
  hasUnverifiedPoint: boolean
}

const EARTH_RADIUS_KM = 6371.0088

/** Great-circle distance between two GeoJSON [longitude, latitude] points. */
export function distanceKm(from: number[], to: number[]): number {
  const toRadians = (degrees: number) => degrees * Math.PI / 180
  const [fromLongitude, fromLatitude] = from.map(toRadians)
  const [toLongitude, toLatitude] = to.map(toRadians)
  const latitudeDelta = toLatitude - fromLatitude
  const longitudeDelta = toLongitude - fromLongitude
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)))
}

export function nearbySites(origin: SiteFeature, features: SiteFeature[], radiusKm: number): NearbySite[] {
  return features
    .filter((site) => site.properties.id !== origin.properties.id)
    .map((site) => ({
      site,
      distanceKm: distanceKm(origin.geometry.coordinates, site.geometry.coordinates),
      hasUnverifiedPoint: !origin.properties.coords_verified || !site.properties.coords_verified,
    }))
    .filter((result) => result.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm
      || a.site.properties.name_en.localeCompare(b.site.properties.name_en))
}
