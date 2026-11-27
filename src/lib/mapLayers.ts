import type { CircleLayerSpecification, ExpressionSpecification, FilterSpecification, SymbolLayerSpecification } from 'maplibre-gl'
import { cityColors } from './cityColors'

export const SITES_SOURCE = 'heritage-sites'
export const SITES_CIRCLES = 'heritage-site-circles'

export function siteLabelsFilter(ids: string[]): FilterSpecification {
  return ['in', ['get', 'id'], ['literal', ids]]
}

export function siteRadius(selectedSiteId: string | null): ExpressionSpecification {
  return ['case', ['==', ['get', 'id'], selectedSiteId ?? ''], 11, 7]
}

export function siteStrokeWidth(nearbyIds: string[]): ExpressionSpecification {
  return ['case', ['in', ['get', 'id'], ['literal', nearbyIds]], 4, 2]
}

export function siteStrokeColor(nearbyIds: string[]): ExpressionSpecification {
  return ['case', ['in', ['get', 'id'], ['literal', nearbyIds]], '#1f2937', '#ffffff']
}

export function circleLayer(selectedSiteId: string | null, nearbyIds: string[]): CircleLayerSpecification {
  return {
    id: SITES_CIRCLES,
    type: 'circle',
    source: SITES_SOURCE,
    paint: {
      'circle-radius': siteRadius(selectedSiteId),
      'circle-color': ['match', ['get', 'city'],
        'kyoto', cityColors.kyoto, 'nara', cityColors.nara,
        'osaka', cityColors.osaka, 'shiga', cityColors.shiga, '#666666'],
      'circle-stroke-color': siteStrokeColor(nearbyIds),
      'circle-stroke-width': siteStrokeWidth(nearbyIds),
    },
  }
}

export const siteLabels: SymbolLayerSpecification = {
  id: 'heritage-site-labels',
  type: 'symbol',
  source: SITES_SOURCE,
  minzoom: 11,
  layout: {
    'text-field': ['get', 'name_en'],
    // This font stack is already used by OpenFreeMap Liberty.
    'text-font': ['Noto Sans Regular'],
    'text-size': 13,
    'text-anchor': 'top',
    'text-offset': [0, 1.1],
    'text-optional': true,
  },
  paint: {
    'text-color': '#222222',
    'text-halo-color': '#ffffff',
    'text-halo-width': 2,
  },
}
