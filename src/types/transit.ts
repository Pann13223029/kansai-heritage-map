export type TransitMode = 'rail' | 'bus'

export interface TransitStop {
  id: string
  name: string
  mode: TransitMode
  coordinates: [number, number]
  osm_url: string
}

export interface WalkingLink {
  stop_id: string
  distance_km: number
  route: [number, number][]
}

export interface TransitOrigin {
  access_point: [number, number]
  access_osm_url: string
  links: WalkingLink[]
}

export interface TransitSnapshot {
  generated_at: string
  osm_data_at: string
  stops: TransitStop[]
  origins: Record<string, TransitOrigin>
}

export interface TransitResult {
  stop: TransitStop
  link: WalkingLink
}
