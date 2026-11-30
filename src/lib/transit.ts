import type { TransitResult, TransitSnapshot, WalkingLink } from '../types/transit'

export function transitResults(snapshot: TransitSnapshot, siteId: string, radiusKm: number): TransitResult[] {
  const origin = snapshot.origins[siteId]
  if (!origin) return []
  const stops = new Map(snapshot.stops.map((stop) => [stop.id, stop]))
  const results = origin.links.flatMap((link) => {
    const stop = stops.get(link.stop_id)
    return stop && link.distance_km <= radiusKm ? [{ stop, link }] : []
  })
  const sorted = (mode: 'rail' | 'bus') => results
    .filter((result) => result.stop.mode === mode)
    .sort((a, b) => a.link.distance_km - b.link.distance_km || a.stop.name.localeCompare(b.stop.name))
    .slice(0, 10)
  return [...sorted('rail'), ...sorted('bus')]
}

export function selectedRoute(results: TransitResult[], stopId: string | null): WalkingLink | null {
  return results.find((result) => result.stop.id === stopId)?.link ?? null
}
