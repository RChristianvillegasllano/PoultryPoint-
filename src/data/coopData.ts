import type { CoopData, PoultryAlert } from '../types/poultryPoint'

export const SOUND_CATEGORIES = [
  { label: 'Normal chatter', key: 'normal' as const, color: 'var(--ok)' },
  { label: 'Distress calls', key: 'distress' as const, color: 'var(--bad)' },
  { label: 'Coughing', key: 'cough' as const, color: 'var(--warn)' },
  { label: 'Alarm calls', key: 'alarm' as const, color: 'var(--accent)' },
  { label: 'Unusually quiet', key: 'quiet' as const, color: 'var(--blue)' },
]

export const ACTIVITY_CATEGORIES = [
  { label: 'Feeding', key: 'feed' as const, color: 'var(--ok)' },
  { label: 'Drinking', key: 'drink' as const, color: 'var(--blue)' },
  { label: 'Moving', key: 'move' as const, color: 'var(--accent)' },
  { label: 'Resting', key: 'rest' as const, color: 'var(--muted)' },
  { label: 'Panting', key: 'pant' as const, color: 'var(--bad)' },
  { label: 'Huddling', key: 'huddle' as const, color: 'var(--warn)' },
]

export const coops: CoopData[] = [
  {
    id: 'A',
    name: 'Coop A',
    t: 27.2,
    status: 'ok',
    label: 'Normal',
    base: 27,
    ev: [5],
    db: 48,
    amp: 0.3,
    st: 'normal chatter',
    s: { normal: 93, distress: 2, cough: 2, alarm: 1, quiet: 2 },
    a: { feed: 24, drink: 10, move: 30, rest: 34, pant: 1, huddle: 1 },
  },
  {
    id: 'B',
    name: 'Coop B',
    t: 28.1,
    status: 'warn',
    label: 'Coughing',
    base: 28,
    ev: [3, 9, 13, 15],
    db: 52,
    amp: 0.4,
    st: 'coughing above normal',
    s: { normal: 82, distress: 3, cough: 11, alarm: 1, quiet: 3 },
    a: { feed: 20, drink: 8, move: 20, rest: 46, pant: 3, huddle: 3 },
  },
  {
    id: 'C',
    name: 'Coop C',
    t: 31.8,
    status: 'bad',
    label: 'Stressed',
    base: 30,
    ev: [14, 16, 17, 19, 20, 22, 23],
    db: 62,
    amp: 0.85,
    st: 'distress calls detected',
    s: { normal: 61, distress: 27, cough: 3, alarm: 5, quiet: 4 },
    a: { feed: 12, drink: 22, move: 16, rest: 30, pant: 18, huddle: 2 },
  },
  {
    id: 'D',
    name: 'Coop D',
    t: 26.9,
    status: 'ok',
    label: 'Normal',
    base: 26.5,
    ev: [],
    db: 47,
    amp: 0.28,
    st: 'normal chatter',
    s: { normal: 95, distress: 1, cough: 1, alarm: 1, quiet: 2 },
    a: { feed: 25, drink: 11, move: 31, rest: 31, pant: 1, huddle: 1 },
  },
]

export const POULTRY_ALERTS: PoultryAlert[] = [
  {
    id: 'al-1',
    coopId: 'C',
    status: 'bad',
    title: 'Distress calls in Coop C',
    description: 'Loud calling while temperature rose',
    timeAgo: '8 min',
  },
  {
    id: 'al-2',
    coopId: 'B',
    status: 'warn',
    title: 'Coughing in Coop B',
    description: '11 events this hour',
    timeAgo: '35 min',
  },
  {
    id: 'al-3',
    coopId: 'C',
    status: 'warn',
    title: 'Panting in Coop C',
    description: 'Birds spreading wings, open beaks',
    timeAgo: '40 min',
  },
]

