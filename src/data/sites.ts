import sitesJson from './sites.geojson?raw'
import type { SiteCollection } from '../types/site'

// npm run check:data validates the checked-in GeoJSON before each phase commit.
export const sites = JSON.parse(sitesJson) as SiteCollection
