import { useEffect, useRef } from 'react'
import type { NearbySite } from '../lib/nearbySites'
import type { Site } from '../types/site'
import styles from './NearbyExplorer.module.css'

interface NearbyExplorerProps {
  origin: Site
  radiusKm: number
  results: NearbySite[]
  onRadiusChange: (radius: number) => void
  onSelectSite: (id: string) => void
  onBack: () => void
}

export default function NearbyExplorer({ origin, radiusKm, results, onRadiusChange, onSelectSite, onBack }: NearbyExplorerProps) {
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
      <fieldset className={styles.radii}>
        <legend>Within a straight-line radius</legend>
        {[2, 5, 10].map((radius) => (
          <label key={radius}>
            <input type="radio" name="nearby-radius" value={radius} checked={radiusKm === radius}
              onChange={() => onRadiusChange(radius)} />{radius} km
          </label>
        ))}
      </fieldset>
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
    </aside>
  )
}
