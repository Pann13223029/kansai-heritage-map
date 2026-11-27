import { cityColors } from '../lib/cityColors'
import type { City, SiteFeature } from '../types/site'
import styles from './SiteSearch.module.css'

interface SiteSearchProps {
  city: City | 'all'
  query: string
  matches: SiteFeature[]
  onCityChange: (city: City | 'all') => void
  onQueryChange: (query: string) => void
  onSelectSite: (id: string) => void
}

export default function SiteSearch({ city, query, matches, onCityChange, onQueryChange, onSelectSite }: SiteSearchProps) {
  return (
    <section className={styles.search} aria-label="Find heritage sites">
      <label htmlFor="site-search">Search sites</label>
      <input id="site-search" type="search" value={query} onChange={(event) => onQueryChange(event.target.value)}
        placeholder="English or Japanese name" autoComplete="off" />
      <label htmlFor="city-filter">City</label>
      <select id="city-filter" value={city} onChange={(event) => onCityChange(event.target.value as City | 'all')}>
        <option value="all">All cities</option>
        {Object.keys(cityColors).map((name) => <option key={name} value={name}>{name.charAt(0).toUpperCase() + name.slice(1)}</option>)}
      </select>
      <p className={styles.count} role="status">{matches.length} {matches.length === 1 ? 'site' : 'sites'} shown</p>
      {matches.length > 0 && (
        <ul className={styles.results} aria-label="Matching sites">
          {matches.map(({ properties: site }) => (
            <li key={site.id}>
              <button type="button" onClick={() => onSelectSite(site.id)}>
                {site.name_en} <span lang="ja">{site.name_ja}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
