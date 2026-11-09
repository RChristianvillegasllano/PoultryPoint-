import type { MonitoringData, AlertItem, HistoricalReading } from '../types/dashboard'

export const mockMonitoring: MonitoringData = {
  areaName: 'Poultry House 01',
  source: 'simulated',
  deviceConnected: false,
  lastUpdated: '12:00 PM (Simulated)',
  temperature: {
    value: 28.5,
    unit: '°C',
    targetMin: 22.0,
    targetMax: 30.0,
    status: 'normal',
    change: '+0.3°C from last hour',
  },
  humidity: {
    value: 64,
    unit: '%',
    targetMin: 50,
    targetMax: 70,
    status: 'normal',
    change: '-2% from last hour',
  },
  sound: {
    value: 42,
    unit: 'activity score',
    level: 'Normal vocalization',
    description: 'Even distribution of chirping with no sudden acoustic spikes',
    max: 100,
    threshold: 75,
  },
  movement: {
    value: 58,
    unit: 'activity score',
    level: 'Moderate dispersal',
    description: 'Flock is roaming and accessing feeders and drinkers evenly',
    max: 100,
    threshold: 80,
  },
}

export const mockHistoricalReadings: HistoricalReading[] = [
  { time: '00:00', temperature: 26.2, humidity: 68, sound: 22, movement: 28 },
  { time: '02:00', temperature: 25.8, humidity: 70, sound: 20, movement: 24 },
  { time: '04:00', temperature: 25.5, humidity: 71, sound: 25, movement: 30 },
  { time: '06:00', temperature: 26.8, humidity: 69, sound: 48, movement: 62 },
  { time: '08:00', temperature: 27.9, humidity: 66, sound: 54, movement: 68 },
  { time: '10:00', temperature: 28.7, humidity: 63, sound: 50, movement: 64 },
  { time: '12:00', temperature: 29.4, humidity: 61, sound: 45, movement: 55 },
  { time: '14:00', temperature: 29.8, humidity: 59, sound: 46, movement: 52 },
  { time: '16:00', temperature: 29.1, humidity: 62, sound: 52, movement: 60 },
  { time: '18:00', temperature: 28.3, humidity: 65, sound: 49, movement: 58 },
  { time: '20:00', temperature: 27.4, humidity: 67, sound: 38, movement: 44 },
  { time: '22:00', temperature: 26.9, humidity: 68, sound: 28, movement: 35 },
]

export const mockHistorical6h: HistoricalReading[] = [
  { time: '07:00', temperature: 27.3, humidity: 67, sound: 51, movement: 65 },
  { time: '08:00', temperature: 27.9, humidity: 66, sound: 54, movement: 68 },
  { time: '09:00', temperature: 28.3, humidity: 64, sound: 52, movement: 66 },
  { time: '10:00', temperature: 28.7, humidity: 63, sound: 50, movement: 64 },
  { time: '11:00', temperature: 29.1, humidity: 62, sound: 47, movement: 59 },
  { time: '12:00', temperature: 29.4, humidity: 61, sound: 45, movement: 55 },
]

export const mockHistorical12h: HistoricalReading[] = [
  { time: '01:00', temperature: 26.0, humidity: 69, sound: 21, movement: 26 },
  { time: '03:00', temperature: 25.6, humidity: 71, sound: 23, movement: 28 },
  { time: '05:00', temperature: 26.1, humidity: 70, sound: 36, movement: 45 },
  { time: '07:00', temperature: 27.3, humidity: 67, sound: 51, movement: 65 },
  { time: '09:00', temperature: 28.3, humidity: 64, sound: 52, movement: 66 },
  { time: '11:00', temperature: 29.1, humidity: 62, sound: 47, movement: 59 },
  { time: '12:00', temperature: 29.4, humidity: 61, sound: 45, movement: 55 },
]

export const mockHistorical7d: HistoricalReading[] = [
  { time: 'Mon', temperature: 27.8, humidity: 65, sound: 43, movement: 56 },
  { time: 'Tue', temperature: 28.1, humidity: 63, sound: 45, movement: 58 },
  { time: 'Wed', temperature: 27.5, humidity: 68, sound: 40, movement: 52 },
  { time: 'Thu', temperature: 28.4, humidity: 62, sound: 46, movement: 60 },
  { time: 'Fri', temperature: 28.9, humidity: 60, sound: 48, movement: 61 },
  { time: 'Sat', temperature: 28.2, humidity: 64, sound: 44, movement: 57 },
  { time: 'Sun', temperature: 28.5, humidity: 64, sound: 42, movement: 58 },
]

export const mockDetailedStats = {
  environment: {
    tempCurrent: 28.5,
    tempMin24h: 25.5,
    tempMax24h: 29.8,
    tempAvg24h: 27.6,
    humidityCurrent: 64,
    humidityMin24h: 59,
    humidityMax24h: 71,
    humidityAvg24h: 65.2,
    thiIndex: 77.4, // Temperature-Humidity Index (provisional comfort index)
    thiStatus: 'Nominal Band (Provisional)',
    dewPoint: '20.8°C',
    sensorCalibrationDate: 'Simulated: 2026-10-15',
  },
  sound: {
    currentScore: 42,
    peakScore24h: 78,
    peakTime: '12:30 PM',
    baselineAvg: 38,
    frequencyBands: [
      { name: 'Low Freq (100-500 Hz)', score: 18, desc: 'Mechanical/vent noise' },
      { name: 'Mid Freq (500-2500 Hz)', score: 44, desc: 'Routine flock chirping' },
      { name: 'High Freq (2500-8000 Hz)', score: 14, desc: 'Acoustic spike baseline' },
    ],
    burstEventsCount: 2,
  },
  movement: {
    currentScore: 58,
    peakScore24h: 72,
    peakTime: '08:15 AM',
    baselineAvg: 51,
    quadrants: [
      { name: 'Zone A North (Feeders)', score: 62, status: 'Uniform Activity' },
      { name: 'Zone A South (Drinkers)', score: 58, status: 'Uniform Activity' },
      { name: 'Zone A East (Resting Bay)', score: 49, status: 'Resting Cluster' },
      { name: 'Zone A West (Transition)', score: 56, status: 'Uniform Activity' },
    ],
    flockDispersionIndex: '88% Uniform (Simulated)',
  },
  hardwareNode: {
    nodeId: 'ESP32-NODE-01',
    firmware: 'v1.4.2-sim',
    battery: '92% (Simulated)',
    rssi: '-64 dBm (Simulated)',
    protocol: 'MQTT / LoRa (Simulated)',
    transmissionInterval: '60 seconds',
    status: 'Disconnected (Simulation Mode Active)',
  },
  provisionalThresholds: {
    tempMin: 22.0,
    tempMax: 30.0,
    humidityMin: 50,
    humidityMax: 70,
    soundAlert: 75,
    movementAlert: 80,
    disclaimer:
      'All threshold values are provisional test benchmarks configurable by the user. They do not constitute veterinary medical advice or disease diagnoses.',
  },
}

export const mockAlerts: AlertItem[] = [
  {
    id: 'alt-001',
    title: 'Sound Activity Peak in Zone B',
    description: 'Sudden spike to score 78 detected during midday feed replenishment. Normal chirp baseline restored.',
    severity: 'warning',
    time: '25m ago',
    category: 'sound',
  },
  {
    id: 'alt-002',
    title: 'Target Temperature Upper Range',
    description: 'Ambient temperature reached 29.8°C. Auxiliary ventilation fans automatically activated.',
    severity: 'info',
    time: '2h ago',
    category: 'environment',
  },
  {
    id: 'alt-003',
    title: 'Low Movement Cluster Detected',
    description: 'Reduced mobility in north quadrant for 30 minutes. Automated camera scan flagged flock resting period.',
    severity: 'info',
    time: '4h ago',
    category: 'movement',
  },
  {
    id: 'alt-004',
    title: 'Simulated Sensor Heartbeat Verified',
    description: 'Scheduled virtual diagnostic completed with 100% telemetry data delivery.',
    severity: 'info',
    time: '6h ago',
    category: 'system',
  },
]
