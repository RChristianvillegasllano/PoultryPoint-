import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { StatusBar, Style } from '@capacitor/status-bar'
import { Capacitor } from '@capacitor/core'
import type { Account, AccountProfileInput, AuthSession } from '../data/authApi'
import { getHouseResponseAlerts, initialHouseControls } from '../data/houseResponse'
import type { HouseControl, HouseControls } from '../data/houseResponse'
import { useTheme } from '../context/useTheme'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
import AuthPage from './AuthPage'
import HouseResponse from './HouseResponse'
import MobileSettings from './MobileSettings'
import { PrivacySheet } from './PrivacyPolicy'
import './mobile.css'

type MetricKey = 'temp' | 'hum' | 'snd' | 'mov'
type HouseKey = 'h1' | 'h2' | 'h3'
type ScreenTab = 'home' | 'house' | 'live' | 'trends' | 'settings' | 'response'

type BirdAction = 'eating' | 'drinking' | 'resting' | 'moving' | 'panting'

interface CageData {
  id: number
  action: BirdAction
}

const INITIAL_CAGES: Record<HouseKey, CageData[]> = {
  h1: [
    { id: 1, action: 'eating' },
    { id: 2, action: 'resting' },
    { id: 3, action: 'drinking' },
    { id: 4, action: 'moving' },
    { id: 5, action: 'eating' },
    { id: 6, action: 'resting' },
    { id: 7, action: 'drinking' },
    { id: 8, action: 'resting' },
    { id: 9, action: 'moving' },
    { id: 10, action: 'eating' },
    { id: 11, action: 'drinking' },
    { id: 12, action: 'resting' },
    { id: 13, action: 'moving' },
    { id: 14, action: 'eating' },
    { id: 15, action: 'resting' },
    { id: 16, action: 'drinking' },
    { id: 17, action: 'moving' },
    { id: 18, action: 'resting' },
  ],
  h2: [
    { id: 1, action: 'panting' },
    { id: 2, action: 'drinking' },
    { id: 3, action: 'drinking' },
    { id: 4, action: 'panting' },
    { id: 5, action: 'moving' },
    { id: 6, action: 'drinking' },
    { id: 7, action: 'panting' },
    { id: 8, action: 'resting' },
    { id: 9, action: 'drinking' },
    { id: 10, action: 'panting' },
    { id: 11, action: 'resting' },
    { id: 12, action: 'drinking' },
    { id: 13, action: 'moving' },
    { id: 14, action: 'resting' },
    { id: 15, action: 'drinking' },
    { id: 16, action: 'panting' },
    { id: 17, action: 'resting' },
    { id: 18, action: 'moving' },
  ],
  h3: [
    { id: 1, action: 'resting' },
    { id: 2, action: 'eating' },
    { id: 3, action: 'resting' },
    { id: 4, action: 'moving' },
    { id: 5, action: 'drinking' },
    { id: 6, action: 'eating' },
    { id: 7, action: 'resting' },
    { id: 8, action: 'resting' },
    { id: 9, action: 'moving' },
    { id: 10, action: 'drinking' },
    { id: 11, action: 'eating' },
    { id: 12, action: 'resting' },
    { id: 13, action: 'resting' },
    { id: 14, action: 'moving' },
    { id: 15, action: 'eating' },
    { id: 16, action: 'resting' },
    { id: 17, action: 'drinking' },
    { id: 18, action: 'resting' },
  ],
}

interface MetricSpec {
  name: string
  unit: string
  lo: number
  hi: number
  g: [number, number]
  a: number
  b: number
  tk: number[]
  thr: number | null
  tc: string
  ok: string
  low?: string
  high: string
  tip: string[]
}

const M: Record<MetricKey, MetricSpec> = {
  temp: {
    name: 'Temperature',
    unit: '°C',
    lo: 22,
    hi: 30,
    g: [15, 40],
    a: 23,
    b: 33,
    tk: [24, 28, 32],
    thr: null,
    tc: 'var(--am)',
    ok: 'Just right',
    low: 'Too cool',
    high: 'Too hot',
    tip: ['Turn on the fans', 'Give fresh, cool water', 'Check again in 30 minutes'],
  },
  hum: {
    name: 'Humidity',
    unit: '%',
    lo: 50,
    hi: 70,
    g: [30, 90],
    a: 48,
    b: 74,
    tk: [50, 60, 70],
    thr: null,
    tc: 'var(--blue)',
    ok: 'Just right',
    low: 'Too dry',
    high: 'Too damp',
    tip: ['Open the vents', 'Check drinkers for leaks', 'Check again in 30 minutes'],
  },
  snd: {
    name: 'Sound',
    unit: '/100',
    lo: 0,
    hi: 75,
    g: [0, 100],
    a: 0,
    b: 100,
    tk: [0, 50, 100],
    thr: 75,
    tc: 'var(--vio)',
    ok: 'Calm',
    high: 'Too loud',
    tip: ['Look for anything that scared the birds', 'Walk through slowly', 'Check again in 30 minutes'],
  },
  mov: {
    name: 'Movement',
    unit: '/100',
    lo: 0,
    hi: 80,
    g: [0, 100],
    a: 0,
    b: 100,
    tk: [0, 50, 100],
    thr: 80,
    tc: 'var(--g)',
    ok: 'Busy and healthy',
    high: 'Too restless',
    tip: ['Look for crowding or pecking', 'Check light and feed', 'Check again in 30 minutes'],
  },
}

interface HouseData {
  name: string
  z: number[]
  ev: [string, string, 'ok' | 'warn' | 'bad'][]
  s: Record<MetricKey, number[]>
}

const H: Record<HouseKey, HouseData> = {
  h1: {
    name: 'House 01',
    z: [62, 58, 49, 56],
    ev: [
      ['6:00 AM', 'Lights on, birds are waking up', 'ok'],
      ['9:10 AM', 'A short noise burst. It settled quickly.', 'ok'],
      ['12:00 PM', 'Everything is in the safe range', 'ok'],
    ],
    s: {
      temp: [26.2, 26, 25.8, 25.6, 25.5, 25.7, 26, 26.5, 27, 27.5, 27.9, 28.2, 28.5],
      hum: [68, 69, 70, 71, 70, 69, 68, 67, 66, 65, 64.5, 64, 64],
      snd: [30, 28, 27, 28, 30, 34, 38, 42, 45, 41, 40, 38, 42],
      mov: [20, 18, 17, 18, 25, 35, 48, 60, 72, 66, 60, 56, 58],
    },
  },
  h2: {
    name: 'House 02',
    z: [66, 70, 38, 44],
    ev: [
      ['6:00 AM', 'Lights on, birds are waking up', 'ok'],
      ['10:30 AM', 'It got hotter than 30°C', 'warn'],
      ['12:00 PM', 'Still too warm at 31.6°C', 'bad'],
    ],
    s: {
      temp: [27, 26.8, 26.5, 26.3, 26.2, 26.6, 27.2, 28, 28.8, 29.6, 30.4, 31, 31.6],
      hum: [66, 67, 68, 68, 67, 66, 65, 64, 62, 61, 60, 59, 58],
      snd: [34, 32, 30, 31, 33, 38, 45, 52, 58, 62, 60, 58, 60],
      mov: [22, 20, 19, 20, 28, 40, 55, 66, 74, 70, 66, 64, 66],
    },
  },
  h3: {
    name: 'House 03',
    z: [58, 54, 52, 50],
    ev: [
      ['6:00 AM', 'Lights on, birds are waking up', 'ok'],
      ['11:15 AM', 'Quiet and calm', 'ok'],
      ['12:00 PM', 'Elevated sound detected. Check the flock.', 'warn'],
    ],
    s: {
      temp: [25.8, 25.6, 25.4, 25.3, 25.4, 25.6, 26, 26.4, 26.9, 27.3, 27.6, 27.9, 28.1],
      hum: [66, 67, 68, 69, 68, 67, 66, 65, 65, 64, 63, 63, 62],
      snd: [28, 26, 25, 26, 28, 31, 35, 38, 41, 38, 45, 67, 79],
      mov: [18, 16, 15, 16, 22, 31, 42, 52, 63, 58, 54, 50, 52],
    },
  },
}

const cur = (h: HouseKey, k: MetricKey) => H[h].s[k][H[h].s[k].length - 1]
const responseAlertsFor = (house: HouseKey) => getHouseResponseAlerts(
  { temperature: cur(house, 'temp'), sound: cur(house, 'snd'), movement: cur(house, 'mov') },
  { temperature: M.temp.hi, sound: M.snd.hi, movement: M.mov.hi },
)
const st = (h: HouseKey, k: MetricKey) => {
  const v = cur(h, k)
  const m = M[k]
  return v < m.lo ? m.low : v > m.hi ? m.high : null
}
const bk = (h: HouseKey) => (Object.keys(M) as MetricKey[]).filter((k) => st(h, k))
const fmt = (v: number) => (Number.isInteger(v) ? v.toString() : v.toFixed(1))
const u = (k: MetricKey) => (M[k].unit === '/100' ? '' : M[k].unit)
const val = (h: HouseKey, k: MetricKey) => fmt(cur(h, k)) + u(k)
const hour = (i: number) => (i === 0 ? '12 AM' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`)

function houseStatus(h: HouseKey): { label: string; isBad: boolean; pillText: string } {
  const bad = bk(h)
  if (bad.length > 0) {
    const reason = st(h, bad[0]) || 'Needs attention'
    return { label: 'Needs attention', isBad: true, pillText: reason }
  }
  return { label: 'Optimal', isBad: false, pillText: 'All in range' }
}

function ChickSvg({ bad }: { bad: boolean }) {
  return (
    <svg className="chick" viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="102" cy="190" rx="50" ry="7" fill="#000" opacity="0.18" />
      <path
        d="M50 122c0-38 22-66 52-66s52 28 52 66c0 32-22 54-52 54s-52-22-52-54z"
        fill="#FFF3DC"
        stroke="#E0CFAE"
        strokeWidth="3"
      />
      <path d="M74 66c-8-14 0-26 12-18 0-14 18-16 20-2 12-8 22 2 14 16z" fill="#F0442C" />
      <path
        d="M52 128c-14 6-14 28 6 34 10-6 14-24-6-34zM152 128c14 6 14 28-6 34-10-6-14-24 6-34z"
        fill="#F3DFBA"
        stroke="#E0CFAE"
        strokeWidth="2"
      />
      <circle cx="76" cy="112" r="8" fill="#FF8F7E" opacity="0.65" />
      <circle cx="128" cy="112" r="8" fill="#FF8F7E" opacity="0.65" />
      <path d="M94 102h16l-8 12z" fill="#F7A823" />
      <path
        d="M84 176v10M120 176v10M78 188h12M114 188h12"
        stroke="#F7A823"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {bad ? (
        <>
          <circle cx="84" cy="92" r="5" fill="#2A1A0E" />
          <circle cx="120" cy="92" r="5" fill="#2A1A0E" />
          <path d="M73 80l16 5M131 80l-16 5" stroke="#2A1A0E" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="102" cy="123" rx="6" ry="7" fill="#B83A22" />
          <path d="M150 60c-8 12-8 21 0 21s8-9 0-21z" fill="#5BB5F0" />
        </>
      ) : (
        <>
          <circle cx="84" cy="90" r="6" fill="#2A1A0E" />
          <circle cx="120" cy="90" r="6" fill="#2A1A0E" />
          <circle cx="86" cy="88" r="2" fill="#fff" />
          <circle cx="122" cy="88" r="2" fill="#fff" />
          <path d="M94 121q8 8 16 0" stroke="#7A3B00" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function MetricIcon({ k }: { k: MetricKey }) {
  if (k === 'temp') {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" />
      </svg>
    )
  }
  if (k === 'hum') {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
      </svg>
    )
  }
  if (k === 'snd') {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24">
      <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  )
}

export default function MobileAppView({
  account, onAuthSuccess, onSaveProfile, onLogout,
}: {
  account: Account | null
  onAuthSuccess: (session: AuthSession) => void
  onSaveProfile: (details: AccountProfileInput) => Promise<void>
  onLogout: () => void
}) {
  const [showSplash, setShowSplash] = useState(true)
  const { isDarkMode, toggleTheme } = useTheme()
  const [isBigText, setIsBigText] = useState(() => localStorage.getItem('poultrypoint_text_size') === 'large')
  const isAuthenticated = account !== null

  // Splash screen transition timer when app opens
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 1800)
    return () => clearTimeout(timer)
  }, [])

  // Configure native Android status bar edge-to-edge
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {})
      if (!isAuthenticated) {
        // Dark scene with light status bar icons
        StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
        StatusBar.setBackgroundColor({ color: '#00000000' }).catch(() => {})
      } else {
        StatusBar.setStyle({ style: isDarkMode ? Style.Dark : Style.Light }).catch(() => {})
        StatusBar.setBackgroundColor({ color: isDarkMode ? '#06110C' : '#F3F8F4' }).catch(() => {})
      }
    }
  }, [isDarkMode, isAuthenticated])

  useEffect(() => {
    document.documentElement.classList.toggle('big', isBigText)
    localStorage.setItem('poultrypoint_text_size', isBigText ? 'large' : 'normal')
  }, [isBigText])

  return (
    <>
      {showSplash && (
        <div className="app-splash-screen" role="dialog" aria-modal="true" aria-label="PoultryPoint starting">
          <div className="app-splash-content">
            <div className="app-splash-logo-wrap">
              <PoultryLogoIcon size={120} animated={true} />
            </div>
            <div className="app-splash-brand">
              <PoultryWordmark themeMode="dark" className="app-splash-wordmark" />
            </div>
            <p className="app-splash-tagline">Flock health &amp; comfort monitoring</p>
            <div className="app-splash-loader">
              <span className="app-splash-dot" />
              <span className="app-splash-dot" />
              <span className="app-splash-dot" />
            </div>
          </div>
        </div>
      )}
      {account ? (
        <MobileDashboard
          account={account}
          onSaveProfile={onSaveProfile}
          onLogout={onLogout}
          isDarkMode={isDarkMode}
          isBigText={isBigText}
          toggleTheme={toggleTheme}
          toggleBigText={setIsBigText}
        />
      ) : (
        <AuthPage onAuthSuccess={onAuthSuccess} />
      )}
    </>
  )
}

function MobileDashboard({
  account, onSaveProfile, onLogout, isDarkMode, isBigText, toggleTheme, toggleBigText,
}: {
  account: Account
  onSaveProfile: (details: AccountProfileInput) => Promise<void>
  onLogout: () => void
  isDarkMode: boolean
  isBigText: boolean
  toggleTheme: () => void
  toggleBigText: (enabled: boolean) => void
}) {
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [tab, setTab] = useState<ScreenTab>('home')
  const [responseBackTab, setResponseBackTab] = useState<Exclude<ScreenTab, 'response'>>('house')
  const [houseControls, setHouseControls] = useState<Partial<Record<HouseKey, HouseControls>>>({})
  const scrollRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [house, setHouse] = useState<HouseKey>('h1')
  const [houseDir, setHouseDir] = useState<'forward' | 'backward'>('forward')
  const [metric, setMetric] = useState<MetricKey>('temp')

  const changeHouse = (nextHouse: HouseKey) => {
    if (nextHouse === house) return
    const order: Record<HouseKey, number> = { h1: 1, h2: 2, h3: 3 }
    setHouseDir(order[nextHouse] > order[house] ? 'forward' : 'backward')
    setHouse(nextHouse)
  }
  const [yest, setYest] = useState(false)
  const [dismissedAlerts, setDismissedAlerts] = useState<Partial<Record<HouseKey, boolean>>>({})
  const [dismissedLiveAlerts, setDismissedLiveAlerts] = useState<Partial<Record<HouseKey, boolean>>>({})
  const [showTodoModal, setShowTodoModal] = useState(false)
  const [offline, setOffline] = useState(false)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [selectedCage, setSelectedCage] = useState<number | null>(null)
  const [isPlayingSound, setIsPlayingSound] = useState(false)
  const [soundVolume, setSoundVolume] = useState(65)
  const [activeMoment, setActiveMoment] = useState<'live' | '1030' | '0600'>('live')
  const [isLivePaused, setIsLivePaused] = useState(false)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  useLayoutEffect(() => {
    if ((tab === 'settings' || tab === 'response') && scrollRef.current) scrollRef.current.scrollTop = 0
    if (tab === 'response') headingRef.current?.focus({ preventScroll: true })
  }, [tab])

  function dismissAlert(target: HouseKey) {
    setDismissedAlerts((previous) => ({ ...previous, [target]: true }))
  }

  function openHouseActions(target: HouseKey) {
    changeHouse(target)
    dismissAlert(target)
    if (responseAlertsFor(target).length) {
      if (tab !== 'response') setResponseBackTab(tab)
      setTab('response')
    } else {
      if (target !== house) setTab('house')
      setShowTodoModal(true)
    }
  }

  function toggleHouseControl(control: HouseControl) {
    setHouseControls((previous) => {
      const devices = previous[house] ?? initialHouseControls
      return { ...previous, [house]: { ...devices, [control]: !devices[control] } }
    })
  }

  // Header Title & Subtitle
  const getHeaderInfo = () => {
    switch (tab) {
      case 'home':
        return {
          title: 'PoultryPoint',
          sub: offline ? 'Offline · last updated 12:00 PM' : 'Updated 2 min ago · Demo data',
        }
      case 'house':
        return {
          title: H[house].name,
          sub: 'Inside the house',
        }
      case 'live':
        return {
          title: 'Live',
          sub: 'See and hear your house',
        }
      case 'trends':
        return {
          title: 'Trends',
          sub: 'Today so far, hour by hour',
        }
      case 'settings':
        return { title: 'Settings' }
      case 'response':
        return { title: 'House controls', sub: H[house].name }
    }
  }

  const hd = getHeaderInfo()

  // House Status calculations
  const badHouses = (Object.keys(H) as HouseKey[]).filter(
    (h) => bk(h).length > 0 && !checked[h]
  )
  const alertHouse = badHouses.find((target) => !dismissedAlerts[target])
  const popupResponse = alertHouse ? responseAlertsFor(alertHouse)[0] : undefined
  const responseAlerts = responseAlertsFor(house)
  const isHouseBad = bk(house).length > 0
  const hData = H[house]
  const hStat = houseStatus(house)
  const badMetrics = bk(house)

  // Interactive Trends Chart calculations
  const mSpec = M[metric]
  const sData = hData.s[metric]
  const W = 340
  const Ht = 190
  const L = 36
  const R2 = 22
  const T = 30
  const B = 26
  const iw = W - L - R2
  const ih = Ht - T - B
  const n = sData.length - 1

  const xPos = (i: number) => L + (i / n) * iw
  const yPos = (v: number) => T + ih - Math.max(0, Math.min(1, (v - mSpec.a) / (mSpec.b - mSpec.a))) * ih
  const isMetricBad = Boolean(st(house, metric))
  const col = isMetricBad ? 'var(--bad)' : 'var(--g)'

  const smoothPath = (arr: number[]) =>
    arr
      .map((v, i) =>
        i
          ? `C${((xPos(i - 1) + xPos(i)) / 2).toFixed(1)} ${yPos(arr[i - 1]).toFixed(1)} ${(
              (xPos(i - 1) + xPos(i)) /
              2
            ).toFixed(1)} ${yPos(v).toFixed(1)} ${xPos(i).toFixed(1)} ${yPos(v).toFixed(1)}`
          : `M${xPos(0)} ${yPos(v).toFixed(1)}`
      )
      .join('')

  const activeIdx = hoverIndex !== null ? hoverIndex : n
  const activePx = xPos(activeIdx)
  const activePy = yPos(sData[activeIdx])
  const activeVal = sData[activeIdx]

  const ghostSeries = sData.map(
    (v, i) => v + Math.sin(i * 1.4 + 1) * (mSpec.b - mSpec.a) * 0.05
  )

  const diff3h = +(sData[n] - sData[n - 3]).toFixed(1)
  const cages = INITIAL_CAGES[house]
  const actionCounts = cages.reduce<Record<BirdAction, number>>(
    (acc, c) => {
      acc[c.action] = (acc[c.action] || 0) + 1
      return acc
    },
    { eating: 0, drinking: 0, resting: 0, moving: 0, panting: 0 }
  )

  return (
    <div className="app" data-s={isHouseBad ? 'bad' : 'ok'}>
      {showPrivacy && <PrivacySheet onClose={() => setShowPrivacy(false)} />}
      {/* Immediate Attention Emergency Red Pop-up */}
      {alertHouse && tab !== 'response' && !showTodoModal && (
        <div className="alert-popup-backdrop" role="dialog" aria-modal="true"
          aria-labelledby="house-alert-title" aria-describedby="house-alert-description">
          <div className="alert-popup-card">
            <button
              type="button"
              className="alert-popup-close"
              aria-label="Dismiss alert"
              onClick={() => dismissAlert(alertHouse)}
            >
              ✕
            </button>
            <div className="alert-popup-beacon">
              <span className="alert-popup-beacon-ring" />
              <div className="alert-popup-beacon-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
            </div>
            <div className="alert-popup-tag">Immediate Attention Required</div>
            <h2 id="house-alert-title">{H[alertHouse].name} Critical Alert</h2>
            <p className="alert-popup-msg" id="house-alert-description">
              {popupResponse
                ? <><strong>{popupResponse.label}</strong> ({popupResponse.reading}{popupResponse.unit}). Check this house.</>
                : <><strong>{st(alertHouse, bk(alertHouse)[0])}</strong> ({val(alertHouse, bk(alertHouse)[0])}). Check this house.</>}
            </p>
            <div className="alert-popup-actions">
              <button
                type="button"
                className="alert-popup-btn-sec"
                onClick={() => dismissAlert(alertHouse)}
              >
                Dismiss
              </button>
              <button
                type="button"
                className="alert-popup-btn-primary"
                onClick={() => openHouseActions(alertHouse)}
              >
                {popupResponse ? 'Open house controls' : 'Inspect house'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* What to do now Action Pop-up Modal */}
      {showTodoModal && isHouseBad && (
        <div
          className="alert-popup-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowTodoModal(false)}
        >
          <div
            className="todo-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="todo-modal-close"
              aria-label="Close action guide"
              onClick={() => setShowTodoModal(false)}
            >
              ✕
            </button>
            <div className="todo-modal-header">
              <span className="todo-modal-pill">Action Guide</span>
              <h3>What to do now</h3>
              <p>
                {hData.name} is currently <strong>{st(house, badMetrics[0])}</strong> ({val(house, badMetrics[0])}). Follow these corrective steps:
              </p>
            </div>
            <ol className="todo-modal-list">
              {M[badMetrics[0]].tip.map((tipText, i) => (
                <li key={i}>
                  <b>{i + 1}</b>
                  <span>{tipText}</span>
                </li>
              ))}
            </ol>
            <div className="todo-modal-actions">
              <button
                type="button"
                className="todo-modal-btn-done"
                onClick={() => {
                  setChecked((prev) => ({ ...prev, [house]: true }))
                  setShowTodoModal(false)
                }}
              >
                ✓ I’ve checked & applied
              </button>
              <button
                type="button"
                className="todo-modal-btn-cancel"
                onClick={() => setShowTodoModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline Banner indicator */}
      {offline && tab !== 'settings' && (
        <div className="banner show off" role="status">
          <i />
          <span>Offline preview is on. Showing sample readings.</span>
        </div>
      )}

      <div className="scroll" ref={scrollRef}>
        {/* Header (clean title and subtitle, logo removed to give way for camera notch) */}
        <div className={tab === 'settings' ? 'hd settings-header' : 'hd'}>
          <div>
            <h1 ref={headingRef} tabIndex={tab === 'response' ? -1 : undefined}>{hd.title}</h1>
            {hd.sub && <small>{hd.sub}</small>}
          </div>
          {tab !== 'settings' && <button
            type="button"
            className="th"
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? (
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>}
        </div>

        {/* ==============================================================
            HOME SCREEN
           ============================================================== */}
        <section className={`screen ${tab === 'home' ? 'on' : ''}`}>
          <div className="glass hero">
            {/* House Picker Pills */}
            <div className="hch" role="group" aria-label="Choose house">
              {(Object.keys(H) as HouseKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={bk(k).length ? 'bad' : ''}
                  aria-pressed={k === house}
                  onClick={() => changeHouse(k)}
                >
                  <i />
                  {H[k].name}
                </button>
              ))}
            </div>

            {/* Mascot & Status Hero Content (transitions smoothly when switching houses) */}
            <div key={house} className={`house-switch-wrap dir-${houseDir}`}>
              {/* Mascot Speech Bubble */}
              <div className="bub">
                {isHouseBad
                  ? checked[house]
                    ? 'Thanks for checking on us!'
                    : `Phew, it’s getting ${
                        st(house, badMetrics[0]) === 'Too hot' ? 'hot' : 'uncomfortable'
                      } in here!`
                  : `Cluck cluck! All is well in ${hData.name}.`}
              </div>

              {/* Score Ring with Chick Mascot */}
              <div className="rw">
                <svg className="score-ring" viewBox="0 0 220 220" aria-hidden="true">
                  <circle cx="110" cy="110" r="100" stroke="var(--ln)" />
                  <circle
                    id="arc"
                    cx="110"
                    cy="110"
                    r="100"
                    stroke={isHouseBad ? 'var(--bad)' : 'var(--g)'}
                    strokeDasharray="628.3"
                    strokeDashoffset={isHouseBad ? 220 : 0}
                  />
                </svg>
                <div className="mw">
                  <ChickSvg bad={isHouseBad} />
                </div>
                <div className={`sp ${isHouseBad ? 'bad' : 'ok'}`}>
                  <b>{hStat.label}</b>
                </div>
                <div className="fc f1">
                  <div>
                    <b>{val(house, 'temp')}</b>
                    <span>{st(house, 'temp') || M.temp.ok}</span>
                  </div>
                </div>
                <div className="fc f2">
                  <div>
                    <b>{val(house, 'hum')}</b>
                    <span>{st(house, 'hum') || M.hum.ok}</span>
                  </div>
                </div>
              </div>

              <h2 className={`hl ${isHouseBad ? 'bad' : ''}`}>
                {isHouseBad
                  ? `${hData.name} is ${(st(house, badMetrics[0]) || '').toLowerCase().replace('too ', 'too ')}`
                  : 'Your birds are happy'}
              </h2>
              <p>
                {isHouseBad
                  ? checked[house]
                    ? 'You reviewed this alert. The reading still needs attention.'
                    : 'Open the house to see what to do.'
                  : 'Everything is in the safe range.'}
              </p>
              <button
                type="button"
                className={`cta ${isHouseBad ? (checked[house] ? 'done' : 'bad') : ''}`}
                onClick={() => {
                  if (isHouseBad && (!checked[house] || responseAlerts.length)) {
                    openHouseActions(house)
                  } else {
                    setTab('house')
                  }
                }}
              >
                {responseAlerts.length ? 'Open house controls'
                  : isHouseBad ? (checked[house] ? '✓ Checked' : 'See what to do') : 'See house details'}
              </button>
            </div>
          </div>

          <div key={`story-${house}`} className={`house-switch-wrap dir-${houseDir}`}>
            <div className="sec">
              <h2>Today’s story</h2>
              <span>{hData.name}</span>
            </div>
            <div className="glass card">
              <ol className="story">
                {hData.ev.map(([t, desc, c], i) => (
                  <li key={i} className={c}>
                    <i />
                    <div>
                      <b>{t}</b>
                      {desc}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="sec">
            <h2>All your houses</h2>
            <span>Tap to open</span>
          </div>
          <div className="glass card house-list-card">
            {(Object.keys(H) as HouseKey[]).map((k) => {
              const badList = bk(k)
              const hasAlert = badList.length > 0
              const alertReason = hasAlert ? st(k, badList[0]) : null

              return (
                <button
                  key={k}
                  type="button"
                  className={`row house-row ${hasAlert ? 'row-alert' : ''}`}
                  onClick={() => {
                    changeHouse(k)
                    setTab('house')
                  }}
                >
                  <div className={`house-row-dot ${hasAlert ? 'alert' : 'ok'}`} />
                  <div className="house-row-info">
                    <div className="house-row-title">
                      <b>{H[k].name}</b>
                      {hasAlert && (
                        <span className="alert-badge">
                          <span className="alert-badge-dot" />
                          {alertReason}
                        </span>
                      )}
                    </div>
                    <div className="house-row-sub">
                      <span>{val(k, 'temp')}</span>
                      <span className="dot-sep">·</span>
                      <span>Humidity {val(k, 'hum')}</span>
                    </div>
                  </div>
                  <div className="house-row-end">
                    <span className={`house-state-tag ${hasAlert ? 'alert' : 'ok'}`}>
                      {hasAlert ? 'Attention' : 'Optimal'}
                    </span>
                    <svg className="ch" viewBox="0 0 24 24">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* ==============================================================
            HOUSE (INSIDE) SCREEN
           ============================================================== */}
        <section className={`screen ${tab === 'house' ? 'on' : ''}`}>
          <div className="app-seg" role="group" aria-label="Choose house">
            {(Object.keys(H) as HouseKey[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={k === house}
                onClick={() => changeHouse(k)}
              >
                {H[k].name}
              </button>
            ))}
          </div>

          <div key={`inside-${house}`} className={`house-switch-wrap dir-${houseDir}`}>
            {/* 24-Hour Trends Interactive Chart Section */}
            <div className="sec" style={{ marginTop: '4px' }}>
              <h2>24-Hour Trends</h2>
              <span>Touch chart to view past readings</span>
            </div>

            {/* Metric Selector Pills for Trends */}
            <div className="metrics-grid-2x2" role="group" aria-label="Choose a reading" style={{ marginBottom: '12px' }}>
              {(Object.keys(M) as MetricKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="pn"
                  aria-pressed={k === metric}
                  onClick={() => setMetric(k)}
                >
                  <MetricIcon k={k} />
                  {M[k].name}
                </button>
              ))}
            </div>

            <div className="glass card" style={{ marginBottom: '14px' }}>
              <div className="ch-h">
                <div>
                  <div className="l">{mSpec.name} today</div>
                  <div className="n">
                    {fmt(sData[n])}
                    {u(metric)} now
                  </div>
                </div>
                <span className="trend">
                  <svg viewBox="0 0 24 24">
                    <path
                      d={
                        diff3h >= 0 ? 'M7 17L17 7M9 7h8v8' : 'M7 7l10 10M17 9v8H9'
                      }
                    />
                  </svg>
                  {diff3h >= 0 ? '+' : '−'}
                  {fmt(Math.abs(diff3h))}
                  {u(metric) || ' pts'} in 3h
                </span>
              </div>

              <svg
                id="plot"
                viewBox="0 0 340 190"
                role="img"
                aria-label="Chart of today’s readings"
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  const px = ((e.clientX - r.left) / r.width) * W
                  const idx = Math.max(0, Math.min(n, Math.round(((px - L) / iw) * n)))
                  setHoverIndex(idx)
                }}
                onPointerLeave={() => setHoverIndex(null)}
              >
                <defs>
                  <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={col} stopOpacity="0.3" />
                    <stop offset="1" stopColor={col} stopOpacity="0" />
                  </linearGradient>
                  <filter id="gl">
                    <feGaussianBlur stdDeviation="3" />
                  </filter>
                </defs>

                {/* Safe Range Band / Threshold line */}
                {mSpec.thr ? (
                  <>
                    <line
                      x1={L}
                      x2={W - R2}
                      y1={yPos(mSpec.thr)}
                      y2={yPos(mSpec.thr)}
                      stroke="var(--bad)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={W - R2}
                      y={yPos(mSpec.thr) - 5}
                      textAnchor="end"
                      fontSize="11"
                      fontWeight="800"
                      fill="var(--bad)"
                    >
                      Alert level
                    </text>
                  </>
                ) : (
                  <>
                    <rect
                      x={L}
                      y={yPos(Math.min(mSpec.hi, mSpec.b))}
                      width={iw}
                      height={yPos(Math.max(mSpec.lo, mSpec.a)) - yPos(Math.min(mSpec.hi, mSpec.b))}
                      rx="8"
                      fill="var(--g)"
                      opacity="0.12"
                    />
                    <text
                      x={L + 8}
                      y={yPos(Math.min(mSpec.hi, mSpec.b)) + 15}
                      fontSize="11"
                      fontWeight="800"
                      fill="var(--g)"
                    >
                      Safe range: {mSpec.lo}–{mSpec.hi}
                      {mSpec.unit}
                    </text>
                  </>
                )}

                {/* Grid ticks */}
                {mSpec.tk.map((v) => (
                  <g key={v}>
                    <line
                      x1={L}
                      x2={W - R2}
                      y1={yPos(v)}
                      y2={yPos(v)}
                      stroke="var(--ln)"
                      strokeDasharray="3 4"
                    />
                    <text
                      x={L - 8}
                      y={yPos(v) + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="var(--mut)"
                    >
                      {v}
                      {mSpec.unit === '°C' ? '°' : ''}
                    </text>
                  </g>
                ))}

                {/* X-axis time labels */}
                {[0, 3, 6, 9, 12].map((i) => (
                  <text
                    key={i}
                    x={xPos(i)}
                    y={Ht - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--mut)"
                  >
                    {hour(i)}
                  </text>
                ))}

                {/* Yesterday comparison path */}
                {yest && (
                  <path
                    d={smoothPath(ghostSeries)}
                    fill="none"
                    stroke="var(--mut)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                )}

                {/* Gradient Area Fill */}
                <path
                  d={`${smoothPath(sData)}L${xPos(n)} ${T + ih}L${xPos(0)} ${T + ih}Z`}
                  fill="url(#fg)"
                />

                {/* Line Glow & Line */}
                <path
                  d={smoothPath(sData)}
                  fill="none"
                  stroke={col}
                  strokeWidth="6"
                  opacity="0.35"
                  filter="url(#gl)"
                />
                <path
                  d={smoothPath(sData)}
                  fill="none"
                  stroke={col}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Active Scrub Line & Bubble */}
                <line
                  x1={activePx}
                  x2={activePx}
                  y1={T}
                  y2={T + ih}
                  stroke="var(--ink)"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
                <circle cx={activePx} cy={activePy} r="6.5" fill="var(--s1)" stroke={col} strokeWidth="3.5" />
                <g transform={`translate(${Math.max(4, Math.min(W - 96, activePx - 46))} 2)`}>
                  <rect width="92" height="22" rx="11" fill="var(--ink)" />
                  <text
                    x="46"
                    y="15.5"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="800"
                    fill="var(--bg)"
                  >
                    {fmt(activeVal)}
                    {u(metric)} · {hour(activeIdx)}
                  </text>
                </g>
              </svg>

              <p className="cap">Touch the chart to read each hour</p>

              <button
                type="button"
                className="sw"
                role="switch"
                aria-checked={yest}
                onClick={() => setYest(!yest)}
              >
                <span>Compare with yesterday</span>
                <i />
              </button>

              <div className="facts">
                <div>
                  <span>Lowest</span>
                  <b>
                    {fmt(Math.min(...sData))}
                    {u(metric)}
                  </b>
                </div>
                <div>
                  <span>Now</span>
                  <b>
                    {fmt(sData[n])}
                    {u(metric)}
                  </b>
                </div>
                <div>
                  <span>Highest</span>
                  <b>
                    {fmt(Math.max(...sData))}
                    {u(metric)}
                  </b>
                </div>
              </div>
            </div>

            {/* Action Bar when an abnormality is detected */}
            {isHouseBad && (
              <div className="inside-alert-banner">
                <div className="inside-alert-text">
                  <b>{st(house, badMetrics[0])} detected</b>
                  <span>{checked[house] ? 'Alert reviewed' : 'Immediate action recommended'}</span>
                </div>
                <button
                  type="button"
                  className="inside-alert-btn"
                  onClick={() => openHouseActions(house)}
                >
                  {responseAlerts.length ? 'House controls' : 'View guide'}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ==============================================================
            LIVE SCREEN (18 Chicken Cages & Audio Stream)
           ============================================================== */}
        <section className={`screen ${tab === 'live' ? 'on' : ''}`}>
          {/* Top Alert Banner if house needs attention */}
          {isHouseBad && !dismissedLiveAlerts[house] && (
            <div className="live-alert-strip">
              <span className="live-alert-dot" />
              <span>{hData.name} needs attention ({st(house, badMetrics[0])})</span>
              <button
                type="button"
                className="live-alert-view"
                onClick={() => openHouseActions(house)}
              >
                {responseAlerts.length ? 'Controls' : 'View guide'}
              </button>
              <button
                type="button"
                className="live-alert-dismiss"
                aria-label="Dismiss live alert"
                onClick={() => setDismissedLiveAlerts((previous) => ({ ...previous, [house]: true }))}
              >
                ✕
              </button>
            </div>
          )}

          {/* House Selector */}
          <div className="hch" role="group" aria-label="Choose house" style={{ margin: '10px 0 14px' }}>
            {(Object.keys(H) as HouseKey[]).map((k) => (
              <button
                key={k}
                type="button"
                className={bk(k).length ? 'bad' : ''}
                aria-pressed={k === house}
                onClick={() => changeHouse(k)}
              >
                <i />
                {H[k].name}
              </button>
            ))}
          </div>

          <div key={`live-${house}`} className={`house-switch-wrap dir-${houseDir}`}>
            {/* Live Camera / Cage Grid Viewport */}
            <div className="live-viewport-card">
              <div className="live-viewport-badge">
                <span className="live-rec-dot" />
                <span>LIVE</span>
              </div>
              <button
                type="button"
                className="live-pause-btn"
                aria-label={isLivePaused ? 'Play stream' : 'Pause stream'}
                onClick={() => setIsLivePaused(!isLivePaused)}
              >
                {isLivePaused ? '▶' : '❚❚'}
              </button>

              {/* 18 Cages Grid: 6 across, 3 rows */}
              <div className="cages-grid">
                {cages.map((cage) => {
                  const isSelected = selectedCage === cage.id
                  const act = cage.action
                  return (
                    <button
                      key={cage.id}
                      type="button"
                      className={`cage-cell act-${act} ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedCage(isSelected ? null : cage.id)}
                      title={`Cage ${cage.id}: ${act}`}
                    >
                      <div className="cage-bars" />
                      <div className="cage-feed-tray" />
                      <div className="cage-water-nipple" />
                      <div className={`cage-chicken ${act}`}>
                        <div className="cage-bird-body">
                          <span className="cage-bird-comb" />
                          <span className="cage-bird-eye" />
                          <span className="cage-bird-beak" />
                          {act === 'panting' && <span className="cage-bird-sweat" />}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Selected Cage Caption or Movement Summary */}
              <div className="live-movement-bar">
                {selectedCage !== null ? (
                  <span className="cage-selected-label">
                    <b>Cage {selectedCage}</b> ·{' '}
                    {cages.find((c) => c.id === selectedCage)?.action.toUpperCase()}
                    <button
                      type="button"
                      className="cage-deselect-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedCage(null)
                      }}
                    >
                      ✕
                    </button>
                  </span>
                ) : (
                  <span>
                    Movement: <b>{st(house, 'mov') || 'Busy and healthy'}</b>
                  </span>
                )}
              </div>
            </div>

            {/* Action Count Legend */}
            <div className="live-legend-row">
              <div className="live-legend-item">
                <span className="leg-dot eating" />
                <span>Eating {actionCounts.eating}</span>
              </div>
              <div className="live-legend-item">
                <span className="leg-dot drinking" />
                <span>Drinking {actionCounts.drinking}</span>
              </div>
              <div className="live-legend-item">
                <span className="leg-dot resting" />
                <span>Resting {actionCounts.resting}</span>
              </div>
              <div className="live-legend-item">
                <span className="leg-dot moving" />
                <span>Moving {actionCounts.moving}</span>
              </div>
              {actionCounts.panting > 0 && (
                <div className="live-legend-item">
                  <span className="leg-dot panting" />
                  <span>Panting {actionCounts.panting}</span>
                </div>
              )}
            </div>
            <p className="live-subnote">
              One bird in each cage. Tap a cage to check on it.
            </p>

            {/* Sound Player in the House */}
            <div className="live-sound-card">
              <div className="live-sound-header">
                <div>
                  <div className="live-sound-label">SOUND IN THE HOUSE</div>
                  <h3>{st(house, 'snd') || 'Calm'}</h3>
                  <small>
                    {cur(house, 'snd')} out of 100 · alert at {M.snd.hi}
                  </small>
                </div>
                <button
                  type="button"
                  className={`live-sound-play-btn ${isPlayingSound ? 'playing' : ''}`}
                  onClick={() => setIsPlayingSound(!isPlayingSound)}
                  aria-label={isPlayingSound ? 'Pause sound stream' : 'Play sound stream'}
                >
                  {isPlayingSound ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Sound Wave Visualizer Dots */}
              <div className={`sound-waveform ${isPlayingSound ? 'active' : ''}`}>
                {Array.from({ length: 32 }).map((_, i) => (
                  <span
                    key={i}
                    className="wave-dot"
                    style={{
                      animationDelay: `${(i * 0.05).toFixed(2)}s`,
                      height: isPlayingSound ? `${6 + (i % 5) * 3}px` : '4px',
                    }}
                  />
                ))}
              </div>

              {/* Volume Slider */}
              <div className="live-volume-row">
                <span>Volume</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={soundVolume}
                  onChange={(e) => setSoundVolume(Number(e.target.value))}
                  className="volume-slider"
                  aria-label="Sound volume"
                />
              </div>

              {/* Recent Moments */}
              <div className="recent-moments-sec">
                <div className="moments-label">RECENT MOMENTS</div>
                <div className="moments-list">
                  <button
                    type="button"
                    className={`moment-row ${activeMoment === 'live' ? 'active' : ''}`}
                    onClick={() => setActiveMoment('live')}
                  >
                    <span className="moment-play-icon">▶</span>
                    <span>Live now</span>
                  </button>
                  <button
                    type="button"
                    className={`moment-row ${activeMoment === '1030' ? 'active' : ''}`}
                    onClick={() => setActiveMoment('1030')}
                  >
                    <span className="moment-play-icon">▶</span>
                    <span>10:30 AM · Distress calls</span>
                  </button>
                  <button
                    type="button"
                    className={`moment-row ${activeMoment === '0600' ? 'active' : ''}`}
                    onClick={() => setActiveMoment('0600')}
                  >
                    <span className="moment-play-icon">▶</span>
                    <span>6:00 AM · Waking up</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Today so far */}
            <div className="today-so-far-sec">
              <div className="today-so-far-header">
                <h3>Today so far</h3>
                <span>12 AM – 12 PM</span>
              </div>
              <div className="today-so-far-grid">
                <div className="today-so-far-card">
                  <div className="tsf-label">Sound</div>
                  <div className="tsf-val">{st(house, 'snd') || 'Calm'}</div>
                  <svg className="tsf-mini-chart" viewBox="0 0 100 24">
                    <path
                      d="M0 16 Q25 18 50 14 T100 12"
                      fill="none"
                      stroke="var(--g)"
                      strokeWidth="2"
                    />
                  </svg>
                  <div className="tsf-footer">{cur(house, 'snd')} out of 100 · alert at 75</div>
                </div>

                <div className="today-so-far-card">
                  <div className="tsf-label">Movement</div>
                  <div className="tsf-val">{st(house, 'mov') || 'Busy and healthy'}</div>
                  <svg className="tsf-mini-chart" viewBox="0 0 100 24">
                    <path
                      d="M0 18 Q25 20 50 15 T100 8"
                      fill="none"
                      stroke="var(--g)"
                      strokeWidth="2"
                    />
                  </svg>
                  <div className="tsf-footer">{cur(house, 'mov')} out of 100 · alert at 80</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {tab === 'response' && (
          <section className="screen on">
            <HouseResponse
              alerts={responseAlerts}
              devices={houseControls[house] ?? initialHouseControls}
              reviewed={Boolean(checked[house])}
              onBack={() => {
                if (scrollRef.current) scrollRef.current.scrollTop = 0
                setTab(responseBackTab)
              }}
              onToggle={toggleHouseControl}
              onReview={() => setChecked((previous) => ({ ...previous, [house]: true }))}
            />
          </section>
        )}

        {/* ==============================================================
            SETTINGS SCREEN
           ============================================================== */}
        <section className={`screen ${tab === 'settings' ? 'on' : ''}`}>
          <MobileSettings
            account={account}
            onSaveProfile={onSaveProfile}
            dark={isDarkMode}
            largeText={isBigText}
            offline={offline}
            onToggleTheme={toggleTheme}
            onTextSize={toggleBigText}
            onToggleOffline={() => setOffline((current) => !current)}
            onPrivacy={() => setShowPrivacy(true)}
            onLogout={onLogout}
          />
        </section>
      </div>

      {/* ==============================================================
          BOTTOM NAVIGATION (Home, House, Live, Settings)
         ============================================================== */}
      <nav className="app-nav" aria-label="Main">
        <button
          type="button"
          aria-current={tab === 'home' ? 'page' : undefined}
          onClick={() => setTab('home')}
        >
          <span className="p">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
              <path d="M9 21v-6h6v6" />
            </svg>
          </span>
          Home
        </button>

        <button
          type="button"
          aria-current={tab === 'house' ? 'page' : undefined}
          onClick={() => setTab('house')}
        >
          <span className="p">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l9 5-9 5-9-5z" />
              <path d="M3 13l9 5 9-5" />
            </svg>
          </span>
          House
        </button>

        <button
          type="button"
          className="nav-live-btn"
          aria-current={tab === 'live' ? 'page' : undefined}
          onClick={() => setTab('live')}
        >
          <span className="p live-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
            </svg>
          </span>
          Live
        </button>

        <button
          type="button"
          aria-current={tab === 'settings' ? 'page' : undefined}
          onClick={() => setTab('settings')}
        >
          <span className="p">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </span>
          Settings
        </button>
      </nav>
    </div>
  )
}
