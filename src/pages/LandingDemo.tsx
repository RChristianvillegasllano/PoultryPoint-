import HouseComfort from '../components/common/HouseComfort'
import { useState } from 'react'
import { Activity, Grid2X2, Thermometer, Volume2 } from 'lucide-react'

const temperatures = [
  26.2, 26, 25.8, 25.6, 25.5, 25.7, 26, 26.5, 27, 27.5, 27.9, 28.2,
  28.5, 29, 29.4, 29.7, 29.4, 29, 28.5, 28, 27.5, 27, 26.7, 26.4,
]

const areas = [
  { label: 'Feeders', activity: 62 },
  { label: 'Drinkers', activity: 58 },
  { label: 'Resting bays', activity: 49 },
  { label: 'Walkways', activity: 56 },
]

const views = [
  { id: 'temperature', label: 'Temperature', icon: Thermometer },
  { id: 'comfort', label: 'Flock comfort', icon: Activity },
  { id: 'sound', label: 'Flock sound', icon: Volume2 },
  { id: 'movement', label: 'Bird movement', icon: Grid2X2 },
] as const

const chart = { width: 480, height: 180, left: 42, right: 468, top: 18, bottom: 146 }
const lastHour = temperatures.length - 1
const x = (hour: number) => chart.left + (hour / lastHour) * (chart.right - chart.left)
const y = (temp: number) => chart.bottom - ((temp - 22) / 10) * (chart.bottom - chart.top)
const temperatureLine = temperatures.map((temp, hour) => `${hour === 0 ? 'M' : 'L'}${x(hour)} ${y(temp)}`).join(' ')
const readingsByHour = temperatures.map((_, hour) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`)

function TemperaturePreview({ hour, onHourChange }: { hour: number; onHourChange: (hour: number) => void }) {
  const reading = `${temperatures[hour].toFixed(1)}°C at ${readingsByHour[hour]}`

  return (
    <>
      <h3 id="demo-title">Temperature over the day</h3>
      <p>The house warmed from {Math.min(...temperatures)}°C before dawn to {Math.max(...temperatures)}°C in the afternoon. Select an hour to inspect its reading.</p>
      <svg className="lp-scrub-chart" viewBox={`0 0 ${chart.width} ${chart.height}`} aria-hidden="true">
        <rect x={chart.left} y={y(30)} width={chart.right - chart.left} height={chart.bottom - y(30)} rx="6" fill="var(--g-lp)" opacity=".12" />
        {[22, 26, 30].map((tick) => (
          <g key={tick}>
            <line x1={chart.left} x2={chart.right} y1={y(tick)} y2={y(tick)} stroke="var(--ln-lp)" />
            <text x={chart.left - 7} y={y(tick) + 4} textAnchor="end" fontSize="14" fill="var(--mut-lp)">{tick}°C</text>
          </g>
        ))}
        <path className="lp-temperature-line" pathLength="1" d={temperatureLine} fill="none" stroke="var(--am-lp)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <line x1={x(hour)} x2={x(hour)} y1={chart.top} y2={chart.bottom} stroke="var(--am-lp)" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx={x(hour)} cy={y(temperatures[hour])} r="5" fill="var(--s1-lp)" stroke="var(--am-lp)" strokeWidth="3" />
        {[0, 6, 12, 18, lastHour].map((tick) => (
          <text key={tick} x={x(tick)} y="170" textAnchor={tick === 0 ? 'start' : tick === lastHour ? 'end' : 'middle'} fontSize="15" fill="var(--mut-lp)">
            {readingsByHour[tick]}
          </text>
        ))}
      </svg>
      <div className="lp-chart-control">
        <label htmlFor="demo-hour">Time of day</label>
        <strong aria-hidden="true">{reading}</strong>
        <input
          id="demo-hour"
          type="range"
          min={0}
          max={lastHour}
          value={hour}
          aria-valuetext={reading}
          onChange={(event) => onHourChange(event.currentTarget.valueAsNumber)}
        />
      </div>
    </>
  )
}

function ComfortPreview() {
  return (
    <>
      <h3 id="demo-title">Flock Comfort Index</h3>
      <p>One score brings together house temperature, sound, and how the birds spread out.</p>
      <div className="lp-comfort-reading"><strong>91</strong><span>out of 100</span></div>
      <HouseComfort bad={false} temperature="28.5°C" temperatureLabel="Just right" humidity="64%" humidityLabel="Just right" />
    </>
  )
}

function SoundPreview() {
  const waveHeights = Array.from({ length: 48 }, (_, index) => (
    7 + Math.abs(Math.sin(index * .21)) * (12 + Math.abs(Math.sin(index * 2.3)) * 40)
  ))

  return (
    <>
      <h3 id="demo-title">Changes in flock sound</h3>
      <p>Track sound levels over time and look for unusual peaks that may warrant a check.</p>
      <svg className="lp-wave-chart" viewBox="0 0 480 80" aria-hidden="true">
        {waveHeights.map((height, index) => (
          <rect key={index} x={index * 10 + 2} y={(80 - height) / 2} width="6" height={height} rx="3" fill="var(--g-lp)" />
        ))}
      </svg>
      <p className="lp-demo-caption">Example waveform showing quiet periods and brief spikes.</p>
    </>
  )
}

function MovementPreview() {
  return (
    <>
      <h3 id="demo-title">Activity by house zone</h3>
      <p>Compare activity near feeders, drinkers, resting bays, and walkways.</p>
      <ul className="lp-zone-readings">
        {areas.map(({ label, activity }) => (
          <li key={label}>
            <span>{label}</span><strong>{activity}<span className="sr-only"> out of 100</span></strong>
            <meter aria-hidden="true" min={0} max={100} value={activity} />
          </li>
        ))}
      </ul>
      <p className="lp-demo-caption">Sample activity on a scale of 0 to 100.</p>
    </>
  )
}

export default function LandingDemo() {
  const [activeView, setActiveView] = useState<(typeof views)[number]['id']>('temperature')
  const [hour, setHour] = useState(12)

  return (
    <section className="lp-section lp-wrap" id="features" aria-labelledby="features-title">
      <h2 className="lp-section-title" id="features-title">Explore a sample poultry house</h2>
      <p className="lp-section-desc">Choose a reading to see what you can monitor in PoultryPoint.</p>
      <div className="lp-demo">
        <div className="lp-demo-nav" role="group" aria-label="Sample readings">
          {views.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-controls="demo-reading" aria-pressed={activeView === id} onClick={() => setActiveView(id)}>
              <Icon aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="lp-demo-reading" id="demo-reading" role="region" aria-labelledby="demo-title">
          <div className="lp-reading-content" key={activeView}>
            {activeView === 'temperature' && <TemperaturePreview hour={hour} onHourChange={setHour} />}
            {activeView === 'comfort' && <ComfortPreview />}
            {activeView === 'sound' && <SoundPreview />}
            {activeView === 'movement' && <MovementPreview />}
          </div>
        </div>
      </div>
    </section>
  )
}
