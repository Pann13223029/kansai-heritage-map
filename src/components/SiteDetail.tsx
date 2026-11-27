import { useEffect, useRef } from 'react'
import { cityColors } from '../lib/cityColors'
import type { Site } from '../types/site'
import styles from './SiteDetail.module.css'

interface SiteDetailProps {
  site: Site
  onClose: () => void
  onExploreNearby: () => void
}

export default function SiteDetail({ site, onClose, onExploreNearby }: SiteDetailProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, site.id])

  return (
    <aside className={styles.panel} aria-labelledby="site-detail-title">
      <button ref={closeRef} className={styles.close} type="button" onClick={onClose} aria-label="Close site details">×</button>
      {site.image_url && (
        <figure className={styles.photo}>
          <img src={site.image_url} alt={site.name_en} />
          {site.image_credit && <figcaption>
            {site.image_source_page
              ? <a href={site.image_source_page} target="_blank" rel="noopener noreferrer">{site.image_credit}</a>
              : site.image_credit}
          </figcaption>}
        </figure>
      )}
      <div className={styles.content}>
        <p className={styles.city}>
          <span className={styles.dot} style={{ backgroundColor: cityColors[site.city] }} aria-hidden="true" />
          {site.city.charAt(0).toUpperCase() + site.city.slice(1)}
        </p>
        <h1 id="site-detail-title">{site.name_en}</h1>
        <p className={styles.japanese} lang="ja">{site.name_ja}</p>
        <p>{site.description_en}</p>
        <button className={styles.explore} type="button" onClick={onExploreNearby}>Explore nearby</button>
        <dl>
          <div><dt>UNESCO listing</dt><dd>{site.listing}</dd></div>
          <div><dt>Inscribed</dt><dd>{site.inscribed_year}</dd></div>
        </dl>
        <a className={styles.unesco} href={site.unesco_url} target="_blank" rel="noopener noreferrer">
          View UNESCO listing <span aria-hidden="true">↗</span>
        </a>
      </div>
    </aside>
  )
}
