import { houseOneReadings, trendPath } from '../data/houseTrends'
import { Fragment, useState } from 'react'
import type { KeyboardEvent } from 'react'

const readings = {
  temp: { title: 'Temperature through the day', desc: 'House 01 cooled before dawn and reached 28.5°C at noon.', unit: '°C', min: 23, max: 33, ticks: [24, 28, 32], data: houseOneReadings.temp },
  humidity: { title: 'Humidity through the day', desc: 'Relative humidity peaked at 71% before dawn and fell to 64% by noon.', unit: '%', min: 48, max: 74, ticks: [50, 60, 70], data: houseOneReadings.hum },
  sound: { title: 'Flock sound through the day', desc: 'House 01 sound readings, scored from 0 to 100.', unit: '/100', min: 0, max: 100, ticks: [0, 50, 100], data: houseOneReadings.snd },
  move: { title: 'Bird movement through the day', desc: 'Activity picked up during the morning, reaching 72 out of 100 at 8 AM.', unit: '/100', min: 0, max: 100, ticks: [0, 50, 100], data: houseOneReadings.mov },
}

const sensors = [
  { key: 'temp', label: 'Temperature', icon: <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/></svg> },
  { key: 'humidity', label: 'Humidity', icon: <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-12z"/></svg> },
  { key: 'sound', label: 'Flock sound', icon: <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg> },
  { key: 'move', label: 'Bird movement', icon: <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8l2 4-2 4-2-4z"/></svg> },
] as const

function timeLabel(hour: number) {
  return `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`
}

export default function LandingDemo() {
  const [key, setKey] = useState<keyof typeof readings>('temp')
  const [hour, setHour] = useState(12)
  const reading = readings[key]
  const lastHour = reading.data.length - 1
  const x = (h: number) => 48 + h / lastHour * 580
  const y = (value: number) => 14 + (1 - (value - reading.min) / (reading.max - reading.min)) * 196
  const line = trendPath(reading.data, x, y)
  const value = reading.data[hour]
  const formatted = reading.unit === '°C' ? `${value.toFixed(1)}°C` : `${value}${reading.unit}`

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = sensors.length
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % count, ArrowDown: (index + 1) % count,
      ArrowLeft: (index + count - 1) % count, ArrowUp: (index + count - 1) % count,
      Home: 0, End: count - 1,
    }
    const next = targets[event.key]
    if (next === undefined) return
    event.preventDefault()
    setKey(sensors[next].key)
    document.getElementById('sensor-' + sensors[next].key)?.focus()
  }

  return (
    <div className="rh-panel" id="demo">
      <div className="rh-panel-grid">
        <div>
          <div className="rh-sensors" role="tablist" aria-label="Readings">
            {sensors.map((sensor, i) => (
              <button key={sensor.key} id={'sensor-' + sensor.key} className="rh-sensor" role="tab"
                type="button" aria-selected={key === sensor.key} aria-controls="reading-panel"
                tabIndex={key === sensor.key ? 0 : -1} onClick={() => setKey(sensor.key)}
                onKeyDown={(event) => navigate(event, i)}>
                {sensor.icon}{sensor.label}
              </button>
            ))}
          </div>
          <p className="rh-sensor-note">Choose a reading to see what PoultryPoint tracks through the day.</p>
        </div>

        <div role="tabpanel" id="reading-panel" aria-labelledby={'sensor-' + key}>
          <div className="rh-chart-head">
            <div>
              <h2 style={{ fontSize: '1.5rem' }} id="ttl">{reading.title}</h2>
              <p id="dsc">{reading.desc}</p>
            </div>
            <div className="rh-chart-value"><span id="val">{formatted}</span><small id="when">at {timeLabel(hour)}</small></div>
          </div>
          <svg className="rh-chart" id="chart" viewBox="0 0 640 240" role="img" aria-label={reading.title}>
            <defs><filter id="rh-line-glow"><feGaussianBlur stdDeviation="2"/></filter><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--field)" stopOpacity=".16"/>
              <stop offset="1" stopColor="var(--field)" stopOpacity="0"/>
            </linearGradient></defs>
            {reading.ticks.map(t => <Fragment key={t}>
              <line x1="48" x2="628" y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray="3 4"/>
              <text x="38" y={y(t) + 4} textAnchor="end">{t}{key === 'temp' ? '°' : ''}</text>
            </Fragment>)}
            <path key={key + '-fill'} className="rh-trend-fill" d={line + ` L ${x(lastHour)} 210 L 48 210 Z`} fill="url(#fade)"/>
            <path key={key + '-glow'} className="rh-trend-fill" d={line} fill="none" stroke="var(--field)" strokeWidth="6" opacity=".3" filter="url(#rh-line-glow)"/>
            <path key={key} className="rh-trend-line" pathLength="1" d={line} fill="none" stroke="var(--field)" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
            <line x1={x(hour)} x2={x(hour)} y1="14" y2="210" stroke="var(--ink)" opacity=".35"/>
            <circle cx={x(hour)} cy={y(value)} r="5" fill="var(--paper)" stroke="var(--field)" strokeWidth="3.5"/>
            {[0, 3, 6, 9, 12].map(h => <text key={h} x={x(h)} y="234" textAnchor={h === lastHour ? 'end' : h ? 'middle' : 'start'}>{timeLabel(h)}</text>)}
          </svg>
          <div className="rh-scrub">
            <label htmlFor="time">Time</label>
            <input type="range" id="time" min="0" max={lastHour} value={hour} step="1" aria-valuetext={timeLabel(hour) + ", " + formatted} onChange={(e) => setHour(e.currentTarget.valueAsNumber)} />
            <output id="timeOut" htmlFor="time">{timeLabel(hour)}</output>
          </div>
          <p className="rh-sample-tag">Demo data. Real readings come from your houses.</p>
        </div>
      </div>
    </div>
  )
}
