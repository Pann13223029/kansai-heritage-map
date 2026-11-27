import { useCallback, useState } from 'react'
import MapView from './components/MapView'
import Legend from './components/Legend'
import SiteDetail from './components/SiteDetail'
import { sites } from './data/sites'

export default function App() {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null)

  const closeSite = useCallback(() => setSelectedSiteId(null), [])
  const selectedSite = sites.features.find((feature) => feature.properties.id === selectedSiteId)?.properties

  return (
    <>
      <MapView selectedSiteId={selectedSiteId} onSelectSite={setSelectedSiteId} />
      <Legend />
      {selectedSite && <SiteDetail site={selectedSite} onClose={closeSite} />}
    </>
  )
}
