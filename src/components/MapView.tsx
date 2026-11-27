import { useEffect, useRef } from 'react'
import { LngLatBounds, Map, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { sites } from '../data/sites'
import { circleLayer, siteLabels, siteRadius, SITES_CIRCLES, SITES_SOURCE, siteLabelsFilter } from '../lib/mapLayers'
import styles from './MapView.module.css'

setWorkerUrl(workerUrl)

interface MapViewProps {
  selectedSiteId: string | null
  visibleIds: string[]
  onSelectSite: (id: string) => void
}

export default function MapView({ selectedSiteId, visibleIds, onSelectSite }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Map | null>(null)
  const selectedRef = useRef(selectedSiteId)
  const visibleRef = useRef(visibleIds)

  useEffect(() => {
    selectedRef.current = selectedSiteId
    const map = mapRef.current
    if (map?.getLayer(SITES_CIRCLES)) {
      map.setPaintProperty(SITES_CIRCLES, 'circle-radius', siteRadius(selectedSiteId))
    }
  }, [selectedSiteId])

  useEffect(() => {
    visibleRef.current = visibleIds
    const map = mapRef.current
    if (map?.getLayer(SITES_CIRCLES)) map.setFilter(SITES_CIRCLES, siteLabelsFilter(visibleIds))
    if (map?.getLayer(siteLabels.id)) map.setFilter(siteLabels.id, siteLabelsFilter(visibleIds))
  }, [visibleIds])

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
      map.addLayer({ ...circleLayer(selectedRef.current), filter: siteLabelsFilter(visibleRef.current) })
      map.addLayer({ ...siteLabels, filter: siteLabelsFilter(visibleRef.current) })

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
      const id: unknown = event.features?.[0]?.properties.id
      if (typeof id === 'string') onSelectSite(id)
    })

    return () => {
      mapRef.current = null
      map.remove()
    }
  }, [onSelectSite])

  return <div ref={containerRef} className={styles.map} role="region" aria-label="Kansai Heritage Map" />
}
