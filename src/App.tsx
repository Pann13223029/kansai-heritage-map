import { useState } from 'react'
import MapView from './components/MapView'
import Legend from './components/Legend'

export default function App() {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null)

  return (
    <>
      <MapView selectedSiteId={selectedSiteId} onSelectSite={setSelectedSiteId} />
      <Legend />
    </>
  )
}
