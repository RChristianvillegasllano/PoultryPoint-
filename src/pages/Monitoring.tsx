import { useState } from 'react'

type MetricKey = 'temp' | 'hum' | 'snd' | 'mov'
type HouseKey = 'h1' | 'h2' | 'h3'

interface MetricConfig {
  name: string
  unit: string
  color: string
  gmin: number
  gmax: number
  lo: number
  hi: number
  cmin: number
  cmax: number
  thr: number | null
  ok: string
  bad: string
  cap: string
}

const METRIC_CONFIG: Record<MetricKey, MetricConfig> = {
  temp: {
    name: 'Temperature',
    unit: '°C',
    color: 'var(--warn)',
    gmin: 15,
    gmax: 40,
    lo: 22,
    hi: 30,
    cmin: 20,
    cmax: 34,
    thr: null,
    ok: 'Comfortable',
    bad: 'Too warm',
    cap: 'Comfortable: 22–30°C',
  },
  hum: {
    name: 'Humidity',
    unit: '%',
    color: 'var(--blue)',
    gmin: 30,
    gmax: 90,
    lo: 50,
    hi: 70,
    cmin: 40,
    cmax: 80,
    thr: null,
    ok: 'Comfortable',
    bad: 'Out of range',
    cap: 'Comfortable: 50–70%',
  },
  snd: {
    name: 'Sound',
    unit: '/100',
    color: '#9B5DE5',
    gmin: 0,
    gmax: 100,
    lo: 0,
    hi: 75,
    cmin: 0,
    cmax: 100,
    thr: 75,
    ok: 'Calm',
    bad: 'Too loud',
    cap: 'Alert level: 75 (Score 0–100)',
  },
  mov: {
    name: 'Movement',
    unit: '/100',
    color: 'var(--ok)',
    gmin: 0,
    gmax: 100,
    lo: 0,
    hi: 80,
    cmin: 0,
    cmax: 100,
    thr: 80,
    ok: 'Active',
    bad: 'Too restless',
    cap: 'Alert level: 80 (Score 0–100)',
  },
}

const ZONE_NAMES = ['Feeders', 'Drinkers', 'Resting area', 'Walkway']

const HOUSES: Record<
  HouseKey,
  {
    name: string
    bursts: string
    z: number[]
    s: Record<MetricKey, number[]>
  }
> = {
  h1: {
    name: 'House 01',
    bursts: '2 short noise bursts, both settled quickly',
    z: [62, 58, 49, 56],
    s: {
      temp: [26.2, 26, 25.8, 25.6, 25.5, 25.7, 26, 26.5, 27, 27.5, 27.9, 28.2, 28.5],
      hum: [68, 69, 70, 71, 70, 69, 68, 67, 66, 65, 64.5, 64, 64],
      snd: [30, 28, 27, 28, 30, 34, 38, 42, 45, 41, 40, 38, 42],
      mov: [20, 18, 17, 18, 25, 35, 48, 60, 72, 66, 60, 56, 58],
    },
  },
  h2: {
    name: 'House 02',
    bursts: '4 noise bursts, elevated distress vocalization',
    z: [66, 70, 38, 44],
    s: {
      temp: [27, 26.8, 26.5, 26.3, 26.2, 26.6, 27.2, 28, 28.8, 29.6, 30.4, 31, 31.6],
      hum: [66, 67, 68, 68, 67, 66, 65, 64, 62, 61, 60, 59, 58],
      snd: [34, 32, 30, 31, 33, 38, 45, 52, 58, 62, 60, 58, 60],
      mov: [22, 20, 19, 20, 28, 40, 55, 66, 74, 70, 66, 64, 66],
    },
  },
  h3: {
    name: 'House 03',
    bursts: 'No unusual noise today',
    z: [58, 54, 52, 50],
    s: {
      temp: [25.8, 25.6, 25.4, 25.3, 25.4, 25.6, 26, 26.4, 26.9, 27.3, 27.6, 27.9, 28.1],
      hum: [66, 67, 68, 69, 68, 67, 66, 65, 65, 64, 63, 63, 62],
      snd: [28, 26, 25, 26, 28, 31, 35, 38, 41, 38, 36, 35, 36],
      mov: [18, 16, 15, 16, 22, 31, 42, 52, 63, 58, 54, 50, 52],
    },
  },
}

export default function Monitoring() {
  const [metric, setMetric] = useState<MetricKey>('temp')
  const [house, setHouse] = useState<HouseKey>('h1')

  const currentHouse = HOUSES[house]
  const currentMetricConfig = METRIC_CONFIG[metric]
  const currentSeries = currentHouse.s[metric]
  const latestValue = currentSeries[currentSeries.length - 1]

  const pct = (m: MetricConfig, v: number) =>
    Math.max(0, Math.min(100, ((v - m.gmin) / (m.gmax - m.gmin)) * 100))

  const isBadMetric = (k: MetricKey) => {
    const m = METRIC_CONFIG[k]
    const s = currentHouse.s[k]
    const v = s[s.length - 1]
    return v < m.lo || v > m.hi
  }

  const badMetrics = (Object.keys(METRIC_CONFIG) as MetricKey[]).filter(isBadMetric)

  const hasAlert = badMetrics.length > 0

  // SVG Chart Calculation
  const W = 640
  const H = 260
  const L = 36
  const R = 14
  const T = 14
  const B = 26
  const iw = W - L - R
  const ih = H - T - B
  const n = currentSeries.length - 1
  const xCoord = (i: number) => L + (i / n) * iw
  const yCoord = (v: number) =>
    T + ih - ((v - currentMetricConfig.cmin) / (currentMetricConfig.cmax - currentMetricConfig.cmin)) * ih

  const step = (currentMetricConfig.cmax - currentMetricConfig.cmin) / 4
  const gridLines = [0, 1, 2, 3, 4].map((i) => currentMetricConfig.cmin + i * step)
  const timeLabels = ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM']

  const pathD = currentSeries
    .map((v, i) => `${i ? 'L' : 'M'}${xCoord(i).toFixed(1)} ${yCoord(v).toFixed(1)}`)
    .join(' ')
  const activeColor = isBadMetric(metric) ? 'var(--bad)' : currentMetricConfig.color

  return (
    <div className="mon-page">
      {/* Header */}
      <header>
        <div>
          <div className="eyebrow">
            <span className={`dot ${hasAlert ? 'bad' : ''}`} />
            <span>Poultry {currentHouse.name}</span>
          </div>
          <h1>{hasAlert ? 'This house needs a look' : 'Everything looks normal'}</h1>
          <div className="sub">
            {hasAlert
              ? `${badMetrics.map((k) => METRIC_CONFIG[k].name.toLowerCase()).join(' and ')} ${
                  badMetrics.length > 1 ? 'are' : 'is'
                } outside the safe range. Please check on the birds.`
              : 'Updated 12:00 PM • Continuous telemetry stream'}
          </div>
        </div>
        <div className="pill">
          <span className="dot" style={{ background: 'var(--accent)' }} />
          <span>Demo data</span>
        </div>
      </header>

      {/* 4 Interactive Gauged Tiles */}
      <section className="mon-tiles" aria-label="Current readings">
        {(Object.keys(METRIC_CONFIG) as MetricKey[]).map((k) => {
          const m = METRIC_CONFIG[k]
          const val = currentHouse.s[k][currentHouse.s[k].length - 1]
          const bad = isBadMetric(k)
          const tileColor = bad ? 'var(--bad)' : m.color
          const isSelected = k === metric

          return (
            <button
              key={k}
              type="button"
              className={`mon-tile ${isSelected ? 'active' : ''}`}
              style={{ ['--tc' as string]: tileColor }}
              aria-pressed={isSelected}
              onClick={() => setMetric(k)}
            >
              <div className="top">
                <span>{m.name}</span>
                <span className={`mon-chip ${bad ? 'bad' : ''}`}>
                  {bad ? m.bad : m.ok}
                </span>
              </div>
              <div className="mon-val">
                {val}
                <small>{m.unit}</small>
              </div>
              <div className="mon-gauge">
                <div
                  className="band"
                  style={{
                    left: `${pct(m, m.lo)}%`,
                    width: `${pct(m, m.hi) - pct(m, m.lo)}%`,
                  }}
                />
                <div
                  className="pin"
                  style={{ left: `${pct(m, val)}%` }}
                />
              </div>
              <div className="cap">{m.cap}</div>
            </button>
          )
        })}
      </section>

      {/* Main Split Layout: Chart on Left, Zones & Summary on Right */}
      <div className="mon-main-split">
        {/* Left: Chart of Today's Readings */}
        <section className="card" aria-label="Today">
          <div className="head">
            <div>
              <h2>{currentMetricConfig.name} today</h2>
              <div className="sub">Poultry {currentHouse.name} · so far today</div>
            </div>
            <div className="seg" role="group" aria-label="Choose house">
              {(Object.keys(HOUSES) as HouseKey[]).map((h) => (
                <button
                  key={h}
                  type="button"
                  aria-pressed={h === house}
                  onClick={() => setHouse(h)}
                >
                  {HOUSES[h].name}
                </button>
              ))}
            </div>
          </div>

          <svg
            style={{ width: '100%', flex: 1, minHeight: '220px', display: 'block' }}
            viewBox="0 0 640 260"
            preserveAspectRatio="none"
            role="img"
            aria-label="Chart of today's readings"
          >
            {/* Grid Lines & Y Axis Labels */}
            {gridLines.map((v, i) => (
              <g key={i}>
                <line
                  x1={L}
                  x2={W - R}
                  y1={yCoord(v)}
                  y2={yCoord(v)}
                  stroke="var(--line)"
                />
                <text
                  x={L - 8}
                  y={yCoord(v) + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--muted)"
                >
                  {Math.round(v)}
                </text>
              </g>
            ))}

            {/* Time Axis Labels */}
            {[0, 3, 6, 9, 12].map((idx, i) => (
              <text
                key={idx}
                x={xCoord(idx)}
                y={H - 6}
                textAnchor={idx === 12 ? 'end' : idx === 0 ? 'start' : 'middle'}
                fontSize="11"
                fill="var(--muted)"
              >
                {timeLabels[i]}
              </text>
            ))}

            {/* Safe Band or Threshold Line */}
            {currentMetricConfig.thr ? (
              <g>
                <line
                  x1={L}
                  x2={W - R}
                  y1={yCoord(currentMetricConfig.thr)}
                  y2={yCoord(currentMetricConfig.thr)}
                  stroke="var(--bad)"
                  strokeDasharray="5 5"
                  opacity={0.65}
                />
                <text
                  x={W - R}
                  y={yCoord(currentMetricConfig.thr) - 5}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--bad)"
                >
                  Alert level ({currentMetricConfig.thr})
                </text>
              </g>
            ) : (
              <rect
                x={L}
                y={yCoord(currentMetricConfig.hi)}
                width={iw}
                height={Math.max(0, yCoord(currentMetricConfig.lo) - yCoord(currentMetricConfig.hi))}
                fill="var(--ok)"
                opacity={0.12}
              />
            )}

            {/* Shaded Area & Line Plot */}
            <path
              d={`${pathD}L${xCoord(n)} ${T + ih}L${xCoord(0)} ${T + ih}Z`}
              fill={activeColor}
              opacity={0.14}
            />
            <path
              d={pathD}
              fill="none"
              stroke={activeColor}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx={xCoord(n)}
              cy={yCoord(latestValue)}
              r={6}
              fill={activeColor}
              stroke="var(--surface)"
              strokeWidth={3}
            />
          </svg>
        </section>

        {/* Right Column: Activity by Zone + Today's Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minHeight: 0 }}>
          {/* Refined Activity by Zone */}
          <section className="card" style={{ flex: 1 }} aria-label="Activity by Zone">
            <div className="head">
              <h2>Activity by Zone</h2>
              <span className="sub">simulated activity level</span>
            </div>
            <div className="mon-zones">
              {currentHouse.z.map((p, i) => (
                <div
                  key={ZONE_NAMES[i]}
                  className="mon-zone"
                  style={{
                    background: `color-mix(in srgb, var(--ok) ${p * 0.4}%, var(--bg))`,
                  }}
                >
                  <span>{ZONE_NAMES[i]}</span>
                  <b>{p} <small style={{ fontSize: '13px', fontWeight: 500, opacity: 0.8 }}>level</small></b>
                </div>
              ))}
            </div>
          </section>

          {/* Today Summary */}
          <section className="card" aria-label="Today summary">
            <h2 style={{ marginBottom: '10px' }}>Today</h2>
            <ul className="mon-list">
              {hasAlert ? (
                <li>
                  <i className="bad" />
                  <span>
                    {badMetrics.map((k) => METRIC_CONFIG[k].name).join(', ')} outside safe range
                  </span>
                </li>
              ) : (
                <li>
                  <i />
                  <span>No alerts today</span>
                </li>
              )}
              <li>
                <i />
                <span>{currentHouse.bursts}</span>
              </li>
              <li>
                <i />
                <span>Sensor battery 92% (Simulated Node)</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
