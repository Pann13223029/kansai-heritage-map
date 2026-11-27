import { useEffect, useRef } from 'react'
import { LngLatBounds, Map, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import sitesJson from '../data/sites.geojson?raw'
import { circleLayer, siteLabels, siteRadius, SITES_CIRCLES, SITES_SOURCE } from '../lib/mapLayers'
import type { SiteCollection } from '../types/site'
import styles from './MapView.module.css'

setWorkerUrl(workerUrl)

// The checked-in data is validated by npm run check:data before each phase commit.
const sites = JSON.parse(sitesJson) as SiteCollection

interface MapViewProps {
  selectedSiteId: string | null
  onSelectSite: (id: string) => void
}

export default function MapView({ selectedSiteId, onSelectSite }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Map | null>(null)
  const selectedRef = useRef(selectedSiteId)

  useEffect(() => {
    selectedRef.current = selectedSiteId
    const map = mapRef.current
    if (map?.getLayer(SITES_CIRCLES)) {
      map.setPaintProperty(SITES_CIRCLES, 'circle-radius', siteRadius(selectedSiteId))
    }
  }, [selectedSiteId])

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
      map.addLayer(circleLayer(selectedRef.current))
      map.addLayer(siteLabels)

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
