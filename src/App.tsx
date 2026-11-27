import { useCallback, useMemo, useState } from 'react'
import MapView from './components/MapView'
import Legend from './components/Legend'
import SiteDetail from './components/SiteDetail'
import { sites } from './data/sites'
import SiteSearch from './components/SiteSearch'
import TourControls from './components/TourControls'
import { matchingSites } from './lib/siteSearch'
import type { City } from './types/site'

export default function App() {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null)
  const [city, setCity] = useState<City | 'all'>('all')
  const [query, setQuery] = useState('')
  const [tourIndex, setTourIndex] = useState<number | null>(null)
  const matches = useMemo(() => matchingSites(sites.features, city, query), [city, query])
  const visibleIds = useMemo(() => matches.map((feature) => feature.properties.id), [matches])

  const changeCity = (nextCity: City | 'all') => { setCity(nextCity); setSelectedSiteId(null); setTourIndex(null) }
  const changeQuery = (nextQuery: string) => { setQuery(nextQuery); setSelectedSiteId(null); setTourIndex(null) }

  const stepTour = (index: number) => {
    if (matches[index]) { setTourIndex(index); setSelectedSiteId(matches[index].properties.id) }
  }
  const startTour = () => stepTour(0)
  const stopTour = () => { setTourIndex(null); setSelectedSiteId(null) }

  const closeSite = useCallback(() => {
    setSelectedSiteId(null)
    document.getElementById('site-search')?.focus()
  }, [])
  const selectedSite = sites.features.find((feature) => feature.properties.id === selectedSiteId)?.properties

  return (
    <>
      <MapView selectedSiteId={selectedSiteId} visibleIds={visibleIds} tourStops={tourIndex === null ? [] : matches}
        onSelectSite={setSelectedSiteId} />
      <SiteSearch city={city} query={query} matches={matches} onCityChange={changeCity}
        onQueryChange={changeQuery} onSelectSite={setSelectedSiteId} />
      <TourControls active={tourIndex !== null} stops={matches} index={tourIndex ?? 0}
        onStart={startTour} onStop={stopTour} onStep={stepTour} />
      {!selectedSite && <Legend />}
      {selectedSite && <SiteDetail site={selectedSite} onClose={closeSite} />}
    </>
  )
}
