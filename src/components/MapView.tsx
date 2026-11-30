import { useEffect, useRef } from 'react'
import { GeoJSONSource, LngLatBounds, Map, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { sites } from '../data/sites'
import type { SiteFeature } from '../types/site'
import { tourLine, stopPoints, walkingLine } from '../lib/mapData'
import { fitWalkingRoute } from '../lib/mapCamera'
import { circleLayer, siteLabels, siteRadius, siteStrokeColor, siteStrokeWidth, SITES_CIRCLES, SITES_SOURCE, siteLabelsFilter, TRANSIT_CIRCLES, TRANSIT_SOURCE, WALKING_ROUTE_SOURCE, transitCircleLayer, walkingRouteLayer } from '../lib/mapLayers'
import type { TransitStop } from '../types/transit'
import styles from './MapView.module.css'

setWorkerUrl(workerUrl)

interface MapViewProps {
  selectedSiteId: string | null
  visibleIds: string[]
  nearbyIds: string[]
  tourStops: SiteFeature[]
  transitStops: TransitStop[]
  walkingRoute: [number, number][] | null
  selectedStopId: string | null
  onSelectTransitStop: (id: string) => void
  onSelectSite: (id: string) => void
}

export default function MapView({ selectedSiteId, visibleIds, nearbyIds, tourStops,
  transitStops, walkingRoute, selectedStopId, onSelectTransitStop, onSelectSite }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Map | null>(null)
  const selectedRef = useRef(selectedSiteId)
  const visibleRef = useRef(visibleIds)
  const nearbyRef = useRef(nearbyIds)
  const tourRef = useRef(tourStops)
  const transitRef = useRef(transitStops)
  const routeRef = useRef(walkingRoute)
  const stopClickRef = useRef(onSelectTransitStop)
  const selectedStopRef = useRef(selectedStopId)

  useEffect(() => { stopClickRef.current = onSelectTransitStop }, [onSelectTransitStop])

  useEffect(() => {
    selectedRef.current = selectedSiteId
    const map = mapRef.current
    if (selectedSiteId) {
      const feature = sites.features.find((site) => site.properties.id === selectedSiteId)
      if (feature && map) map.easeTo({ center: [feature.geometry.coordinates[0], feature.geometry.coordinates[1]], duration: 500 })
    }
    if (map?.getLayer(SITES_CIRCLES)) {
      map.setPaintProperty(SITES_CIRCLES, 'circle-radius', siteRadius(selectedSiteId))
    }
  }, [selectedSiteId])

  useEffect(() => {
    tourRef.current = tourStops
    const source = mapRef.current?.getSource('tour-line')
    if (source instanceof GeoJSONSource) source.setData(tourLine(tourStops))
  }, [tourStops])

  useEffect(() => {
    visibleRef.current = visibleIds
    const map = mapRef.current
    if (map?.getLayer(SITES_CIRCLES)) map.setFilter(SITES_CIRCLES, siteLabelsFilter(visibleIds))
    if (map?.getLayer(siteLabels.id)) map.setFilter(siteLabels.id, siteLabelsFilter(visibleIds))
  }, [visibleIds])

  useEffect(() => {
    nearbyRef.current = nearbyIds
    const map = mapRef.current
    if (map?.getLayer(SITES_CIRCLES)) {
      map.setPaintProperty(SITES_CIRCLES, 'circle-stroke-width', siteStrokeWidth(nearbyIds))
      map.setPaintProperty(SITES_CIRCLES, 'circle-stroke-color', siteStrokeColor(nearbyIds))
    }
  }, [nearbyIds])

  useEffect(() => {
    transitRef.current = transitStops
    const source = mapRef.current?.getSource(TRANSIT_SOURCE)
    if (source instanceof GeoJSONSource) source.setData(stopPoints(transitStops))
  }, [transitStops])

  useEffect(() => {
    routeRef.current = walkingRoute
    const map = mapRef.current
    const source = map?.getSource(WALKING_ROUTE_SOURCE)
    if (source instanceof GeoJSONSource) source.setData(walkingLine(walkingRoute))
    if (map && walkingRoute?.length) fitWalkingRoute(map, walkingRoute)
  }, [walkingRoute])

  useEffect(() => {
    selectedStopRef.current = selectedStopId
    const map = mapRef.current
    if (map?.getLayer(TRANSIT_CIRCLES)) map.setPaintProperty(TRANSIT_CIRCLES, 'circle-radius',
      ['case', ['==', ['get', 'id'], selectedStopId ?? ''], 10, 6])
  }, [selectedStopId])

  useEffect(() => {
    if (!containerRef.current) return

    const map = new Map({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [135.65, 34.85],
      zoom: 8.5,
    })
    mapRef.current = map
    map.addControl(new NavigationControl(), 'top-right')

    map.on('load', () => {
      map.addSource(SITES_SOURCE, { type: 'geojson', data: sites })
      map.addLayer({ ...circleLayer(selectedRef.current, nearbyRef.current), filter: siteLabelsFilter(visibleRef.current) })
      map.addLayer({ ...siteLabels, filter: siteLabelsFilter(visibleRef.current) })
      map.addSource('tour-line', { type: 'geojson', data: tourLine(tourRef.current) })
      map.addLayer({ id: 'tour-line', type: 'line', source: 'tour-line', paint: {
        'line-color': '#333333', 'line-width': 2, 'line-dasharray': [2, 3], 'line-opacity': 0.7,
      } }, SITES_CIRCLES)
      map.addSource(WALKING_ROUTE_SOURCE, { type: 'geojson', data: walkingLine(routeRef.current) })
      map.addLayer(walkingRouteLayer, SITES_CIRCLES)
      map.addSource(TRANSIT_SOURCE, { type: 'geojson', data: stopPoints(transitRef.current) })
      map.addLayer(transitCircleLayer(selectedStopRef.current))

      const bounds = new LngLatBounds()
      for (const site of sites.features) {
        const [longitude, latitude] = site.geometry.coordinates
        bounds.extend([longitude, latitude])
      }
      map.fitBounds(bounds, { padding: 64, maxZoom: 12, duration: 0 })
    })

    map.on('mouseenter', SITES_CIRCLES, () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', SITES_CIRCLES, () => { map.getCanvas().style.cursor = '' })
    map.on('click', SITES_CIRCLES, (event) => {
      if (map.queryRenderedFeatures(event.point, { layers: [TRANSIT_CIRCLES] }).length) return
      const id: unknown = event.features?.[0]?.properties.id
      if (typeof id === 'string') onSelectSite(id)
    })
    map.on('mouseenter', TRANSIT_CIRCLES, () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', TRANSIT_CIRCLES, () => { map.getCanvas().style.cursor = '' })
    map.on('click', TRANSIT_CIRCLES, (event) => {
      const id: unknown = event.features?.[0]?.properties.id
      if (typeof id === 'string') stopClickRef.current(id)
    })

    return () => {
      mapRef.current = null
      map.remove()
    }
  }, [onSelectSite])

  return <div ref={containerRef} className={styles.map} role="region" aria-label="Kansai Heritage Map. Use the matching sites list to select a site with a keyboard." />
}
