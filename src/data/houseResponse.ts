export type HouseMetric = 'temp' | 'hum' | 'snd' | 'mov'

export interface HouseResponseAlert {
  metric: HouseMetric
  label: string
  reading: number
  limit: number
  unit: string
  outside: 'below' | 'above'
}

export type HouseControl = 'fan' | 'exhaust' | 'light'
export type HouseControls = Record<HouseControl, boolean>

export const initialHouseControls: HouseControls = { fan: false, exhaust: false, light: false }
