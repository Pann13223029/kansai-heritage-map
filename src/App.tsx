import { useCallback, useMemo, useState } from 'react'
import MapView from './components/MapView'
import Legend from './components/Legend'
import SiteDetail from './components/SiteDetail'
import { sites } from './data/sites'
import SiteSearch from './components/SiteSearch'
import { matchingSites } from './lib/siteSearch'
import type { City } from './types/site'

export default function App() {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null)
  const [city, setCity] = useState<City | 'all'>('all')
  const [query, setQuery] = useState('')
  const matches = useMemo(() => matchingSites(sites.features, city, query), [city, query])
  const visibleIds = useMemo(() => matches.map((feature) => feature.properties.id), [matches])

  const changeCity = (nextCity: City | 'all') => { setCity(nextCity); setSelectedSiteId(null) }
  const changeQuery = (nextQuery: string) => { setQuery(nextQuery); setSelectedSiteId(null) }

  const closeSite = useCallback(() => setSelectedSiteId(null), [])
  const selectedSite = sites.features.find((feature) => feature.properties.id === selectedSiteId)?.properties

  return (
    <>
      <MapView selectedSiteId={selectedSiteId} visibleIds={visibleIds} onSelectSite={setSelectedSiteId} />
      <SiteSearch city={city} query={query} matches={matches} onCityChange={changeCity}
        onQueryChange={changeQuery} onSelectSite={setSelectedSiteId} />
      <Legend />
      {selectedSite && <SiteDetail site={selectedSite} onClose={closeSite} />}
    </>
  )
}
