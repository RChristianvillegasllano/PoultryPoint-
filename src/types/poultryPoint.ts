export interface CoopSoundMix {
  normal: number
  distress: number
  cough: number
  alarm: number
  quiet: number
}

export interface CoopActivityMix {
  feed: number
  drink: number
  move: number
  rest: number
  pant: number
  huddle: number
}

export type CoopStatus = 'ok' | 'warn' | 'bad'

export interface CoopData {
  id: string
  name: string
  t: number
  status: CoopStatus
  label: string
  base: number
  ev: number[]
  db: number
  amp: number
  st: string
  s: CoopSoundMix
  a: CoopActivityMix
}

export interface PoultryAlert {
  id: string
  coopId: string
  status: CoopStatus
  title: string
  description: string
  timeAgo: string
}

