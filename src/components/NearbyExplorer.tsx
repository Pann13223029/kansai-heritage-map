import { useEffect, useRef } from 'react'
import type { NearbySite } from '../lib/nearbySites'
import type { Site } from '../types/site'
import type { TransitResult } from '../types/transit'
import styles from './NearbyExplorer.module.css'

interface NearbyExplorerProps {
  origin: Site
  radiusKm: number
  results: NearbySite[]
  tab: 'heritage' | 'transit'
  onTabChange: (tab: 'heritage' | 'transit') => void
  transitResults: TransitResult[]
  transitAvailable: boolean
  transitLoaded: boolean
  snapshotDate: string
  selectedStopId: string | null
  onSelectTransitStop: (id: string) => void
  onRadiusChange: (radius: number) => void
  onSelectSite: (id: string) => void
  onBack: () => void
}

const walkingDistance = (km: number) => km < 0.05 ? '<0.1 km' : `${km.toFixed(1)} km`

export default function NearbyExplorer({ origin, radiusKm, results, tab, onTabChange, transitResults,
  transitAvailable, transitLoaded, snapshotDate, selectedStopId, onSelectTransitStop,
  onRadiusChange, onSelectSite, onBack }: NearbyExplorerProps) {
  const backRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    backRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onBack])

  return (
    <aside className={styles.panel} aria-labelledby="nearby-title">
      <button ref={backRef} className={styles.back} type="button" onClick={onBack}>← Site details</button>
      <h1 id="nearby-title">Explore nearby</h1>
      <p className={styles.origin}>From {origin.name_en}</p>
      <div className={styles.tabs} role="group" aria-label="Nearby results">
        <button type="button" aria-pressed={tab === 'heritage'} onClick={() => onTabChange('heritage')}>Heritage</button>
        <button type="button" aria-pressed={tab === 'transit'} onClick={() => onTabChange('transit')}>Transit</button>
      </div>
      <fieldset className={styles.radii}>
        <legend>{tab === 'heritage' ? 'Within a straight-line radius' : 'Within a walking-route distance'}</legend>
        {[2, 5, 10].map((radius) => (
          <label key={radius}>
            <input type="radio" name="nearby-radius" value={radius} checked={radiusKm === radius}
              onChange={() => onRadiusChange(radius)} />{radius} km
          </label>
        ))}
      </fieldset>
      {tab === 'heritage' ? <>
        <p className={styles.count} aria-live="polite">{results.length} {results.length === 1 ? 'site' : 'sites'} nearby</p>
        <ol className={styles.results}>
          {results.map(({ site, distanceKm, hasUnverifiedPoint }) => (
            <li key={site.properties.id}>
              <button type="button" onClick={() => onSelectSite(site.properties.id)}>
                <span className={styles.name}>{site.properties.name_en}</span>
                <span className={styles.distance}>{distanceKm.toFixed(1)} km straight-line estimate</span>
                {hasUnverifiedPoint && <span className={styles.warning}>Unverified point: distance may be inaccurate.</span>}
              </button>
            </li>
          ))}
        </ol>
        {!results.length && <p>No other sites in this radius. Try a wider radius.</p>}
        <p className={styles.reflection}>Grouping nearby visits may reduce travel. These straight-line estimates do not measure routes or environmental impact.</p>
      </> : <section aria-label="Transit stops">
        {!transitLoaded ? <p>Loading saved transit data…</p> : !transitAvailable
          ? <p>Walking distances are unavailable here because a public access point has not been reviewed.</p>
          : <>
            <p className={styles.count} aria-live="polite">{transitResults.length} reviewed {transitResults.length === 1 ? 'stop' : 'stops'} within {radiusKm} km</p>
            <p>Up to 10 rail and 10 bus stops are shown.</p>
            {(['rail', 'bus'] as const).map((mode) => <div key={mode}>
              <h2>{mode === 'rail' ? 'Rail stations' : 'Bus stops'}</h2>
              <ol className={styles.results}>
                {transitResults.filter((result) => result.stop.mode === mode).map(({ stop, link }) => <li key={stop.id}>
                  <button type="button" aria-pressed={selectedStopId === stop.id}
                    aria-label={`${stop.name}, ${mode === 'rail' ? 'rail station' : 'bus stop'}, ${walkingDistance(link.distance_km)} walking-route estimate`}
                    onClick={() => onSelectTransitStop(stop.id)}>
                    <span className={styles.name}>{stop.name}</span>
                    <span className={styles.distance}>{walkingDistance(link.distance_km)} walking-route estimate</span>
                  </button>
                </li>)}
              </ol>
            </div>)}
            {!transitResults.length && <p>No reviewed stops in this distance. Try a wider radius.</p>}
            {selectedStopId && <p className={styles.routeNote}>Selected route shown on the map.</p>}
            <p className={styles.reflection}>Stops and paths may change. Routes are estimates from reviewed mapped access points; no timetable or service availability is checked.</p>
            <p className={styles.source}>Source: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> · snapshot {snapshotDate}</p>
          </>}
      </section>}
    </aside>
  )
}
