type ResponseMetric = 'temperature' | 'sound' | 'movement'
type Readings = Record<ResponseMetric, number>

const alertLabels: Record<ResponseMetric, string> = {
  temperature: 'High temperature',
  sound: 'Possible distress · elevated sound',
  movement: 'Possible distress · elevated movement',
}

export interface HouseResponseAlert {
  metric: ResponseMetric
  label: string
  reading: number
  limit: number
  unit: string
}

export function getHouseResponseAlerts(readings: Readings, limits: Readings): HouseResponseAlert[] {
  return (Object.keys(alertLabels) as ResponseMetric[])
    .filter((metric) => readings[metric] > limits[metric])
    .map((metric) => ({
      metric,
      label: alertLabels[metric],
      reading: readings[metric],
      limit: limits[metric],
      unit: metric === 'temperature' ? '°C' : '/100',
    }))
}

export type HouseControl = 'fan' | 'exhaust' | 'light'
export type HouseControls = Record<HouseControl, boolean>

export const initialHouseControls: HouseControls = { fan: false, exhaust: false, light: false }
