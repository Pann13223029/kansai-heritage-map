import { LngLatBounds, type Map } from 'maplibre-gl'

/** Keep a selected walking route visible beside the floating controls. */
export function fitWalkingRoute(map: Map, route: [number, number][]) {
  const bounds = new LngLatBounds()
  for (const point of route) bounds.extend(point)
  const mobile = window.innerWidth <= 640
  map.fitBounds(bounds, { padding: mobile
    ? { top: 225, right: 24, bottom: Math.round(window.innerHeight / 2) + 24, left: 24 }
    : { top: 80, right: 390, bottom: 80, left: 305 }, maxZoom: 15.5, duration: 500 })
}
