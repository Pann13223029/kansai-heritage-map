import type { City } from '../types/site'

export const cityColors = {
  kyoto: '#E69F00',
  nara: '#56B4E9',
  osaka: '#009E73',
  shiga: '#D55E00',
} as const satisfies Record<City, string>
