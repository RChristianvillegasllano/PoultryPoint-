export type Severity = 'info' | 'warning' | 'critical'

export interface AlertItem {
  id: string
  title: string
  description: string
  severity: Severity
  time: string
  category: 'sound' | 'movement' | 'environment' | 'system'
}

export interface MetricData {
  value: number
  unit: string
  targetMin: number
  targetMax: number
  status: 'normal' | 'warning' | 'alert'
  change: string
}

export interface ActivityData {
  value: number
  unit: string
  level: string
  description: string
  max: number
  threshold: number
}

export interface HistoricalReading {
  time: string
  temperature: number
  humidity: number
  sound: number
  movement: number
}

export interface MonitoringData {
  areaName: string
  source: 'simulated'
  deviceConnected: boolean
  lastUpdated: string
  temperature: MetricData
  humidity: MetricData
  sound: ActivityData
  movement: ActivityData
}

