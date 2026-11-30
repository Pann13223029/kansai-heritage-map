import type { SiteFeature } from '../types/site'
import type { TransitStop } from '../types/transit'

export function tourLine(stops: SiteFeature[]): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return { type: 'FeatureCollection', features: stops.length < 2 ? [] : [{
    type: 'Feature', properties: {}, geometry: { type: 'LineString',
      coordinates: stops.map((stop) => stop.geometry.coordinates) },
  }] }
}

export function stopPoints(stops: TransitStop[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return { type: 'FeatureCollection', features: stops.map((stop) => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: stop.coordinates },
    properties: { id: stop.id, mode: stop.mode },
  })) }
}

export function walkingLine(coordinates: [number, number][] | null): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return { type: 'FeatureCollection', features: coordinates ? [{
    type: 'Feature', geometry: { type: 'LineString', coordinates }, properties: {},
  }] : [] }
}
