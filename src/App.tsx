import { useCallback, useEffect, useMemo, useState } from 'react'
import MapView from './components/MapView'
import Legend from './components/Legend'
import SiteDetail from './components/SiteDetail'
import { sites } from './data/sites'
import SiteSearch from './components/SiteSearch'
import TourControls from './components/TourControls'
import NearbyExplorer from './components/NearbyExplorer'
import { nearbySites } from './lib/nearbySites'
import { matchingSites } from './lib/siteSearch'
import { selectedRoute, transitResults } from './lib/transit'
import type { City } from './types/site'
import type { TransitSnapshot } from './types/transit'

export default function App() {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null)
  const [city, setCity] = useState<City | 'all'>('all')
  const [query, setQuery] = useState('')
  const [tourIndex, setTourIndex] = useState<number | null>(null)
  const [nearbyOriginId, setNearbyOriginId] = useState<string | null>(null)
  const [nearbyRadiusKm, setNearbyRadiusKm] = useState(5)
  const [nearbyTab, setNearbyTab] = useState<'heritage' | 'transit'>('heritage')
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null)
  const [transitSnapshot, setTransitSnapshot] = useState<TransitSnapshot | null>(null)
  useEffect(() => {
    if (nearbyOriginId && !transitSnapshot) {
      import('./data/transit-snapshot.json?raw').then(({ default: text }) => {
        setTransitSnapshot(JSON.parse(text) as TransitSnapshot)
      })
    }
  }, [nearbyOriginId, transitSnapshot])
  const matches = useMemo(() => matchingSites(sites.features, city, query), [city, query])
  const visibleIds = useMemo(() => matches.map((feature) => feature.properties.id), [matches])
  const nearbyOrigin = sites.features.find((feature) => feature.properties.id === nearbyOriginId)
  const nearbyResults = useMemo(() => nearbyOrigin
    ? nearbySites(nearbyOrigin, sites.features, nearbyRadiusKm) : [], [nearbyOrigin, nearbyRadiusKm])
  const nearbyIds = useMemo(() => nearbyResults.map((result) => result.site.properties.id), [nearbyResults])
  const transitMatches = useMemo(() => transitSnapshot && nearbyOriginId
    ? transitResults(transitSnapshot, nearbyOriginId, nearbyRadiusKm) : [], [transitSnapshot, nearbyOriginId, nearbyRadiusKm])
  const route = selectedRoute(transitMatches, selectedStopId)

  const changeCity = (nextCity: City | 'all') => { setCity(nextCity); setSelectedSiteId(null); setTourIndex(null); setNearbyOriginId(null) }
  const changeQuery = (nextQuery: string) => { setQuery(nextQuery); setSelectedSiteId(null); setTourIndex(null); setNearbyOriginId(null) }

  const selectSite = useCallback((id: string) => { setSelectedSiteId(id); setNearbyOriginId(null); setSelectedStopId(null) }, [])
  const exploreNearby = () => {
    setCity('all'); setQuery(''); setTourIndex(null)
    setNearbyRadiusKm(5); setNearbyTab('heritage'); setSelectedStopId(null); setNearbyOriginId(selectedSiteId)
  }
  const changeNearbyRadius = (radius: number) => { setNearbyRadiusKm(radius); setSelectedStopId(null) }
  const changeNearbyTab = (tab: 'heritage' | 'transit') => { setNearbyTab(tab); setSelectedStopId(null) }

  const stepTour = (index: number) => {
    if (matches[index]) { setNearbyOriginId(null); setSelectedStopId(null); setTourIndex(index); setSelectedSiteId(matches[index].properties.id) }
  }
  const startTour = () => stepTour(0)
  const stopTour = () => { setTourIndex(null); setSelectedSiteId(null) }

  const closeSite = useCallback(() => {
    setSelectedSiteId(null)
    setNearbyOriginId(null)
    setSelectedStopId(null)
    document.getElementById('site-search')?.focus()
  }, [])
  const closeNearby = useCallback(() => setNearbyOriginId(null), [])
  const selectedSite = sites.features.find((feature) => feature.properties.id === selectedSiteId)?.properties

  return (
    <>
      <MapView selectedSiteId={selectedSiteId} visibleIds={visibleIds}
        nearbyIds={nearbyTab === 'heritage' ? nearbyIds : []}
        transitStops={nearbyOriginId && nearbyTab === 'transit' ? transitMatches.map((result) => result.stop) : []}
        walkingRoute={nearbyTab === 'transit' ? route?.route ?? null : null}
        selectedStopId={selectedStopId} onSelectTransitStop={setSelectedStopId}
        tourStops={tourIndex === null ? [] : matches} onSelectSite={selectSite} />
      <SiteSearch city={city} query={query} matches={matches} onCityChange={changeCity}
        onQueryChange={changeQuery} onSelectSite={selectSite} />
      <TourControls active={tourIndex !== null} stops={matches} index={tourIndex ?? 0}
        onStart={startTour} onStop={stopTour} onStep={stepTour} />
      {!selectedSite && <Legend />}
      {nearbyOrigin ? <NearbyExplorer origin={nearbyOrigin.properties} radiusKm={nearbyRadiusKm}
        results={nearbyResults} onRadiusChange={changeNearbyRadius} onSelectSite={selectSite}
        tab={nearbyTab} onTabChange={changeNearbyTab} transitResults={transitMatches}
        transitAvailable={Boolean(transitSnapshot?.origins[nearbyOriginId ?? ''])}
        transitLoaded={Boolean(transitSnapshot)}
        snapshotDate={transitSnapshot?.osm_data_at ?? ''} selectedStopId={selectedStopId}
        onSelectTransitStop={setSelectedStopId}
        onBack={closeNearby} />
        : selectedSite && <SiteDetail site={selectedSite} onClose={closeSite} onExploreNearby={exploreNearby} />}
    </>
  )
}
