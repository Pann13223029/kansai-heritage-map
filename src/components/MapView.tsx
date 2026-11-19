import { useEffect, useRef } from 'react'
import { Map, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import styles from './MapView.module.css'

// Let Vite emit the worker as a separate asset and resolve its URL.
setWorkerUrl(workerUrl)

export default function MapView() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const map = new Map({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [135.65, 34.85],
      zoom: 8.5,
    })

    map.addControl(new NavigationControl(), 'top-right')

    // Release the canvas, listeners, and workers on unmount.
    return () => map.remove()
  }, [])

  return (
    <div
      ref={containerRef}
      className={styles.map}
      role="region"
      aria-label="Kansai Heritage Map"
    />
  )
}
