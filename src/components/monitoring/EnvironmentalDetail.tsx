import { Thermometer, Droplets, Gauge, Compass } from 'lucide-react'
import { mockDetailedStats } from '../../data/mockData'

export default function EnvironmentalDetail() {
  const env = mockDetailedStats.environment

  return (
    <section className="card">
      <div className="head">
        <div className="flex items-center gap-2.5">
          <div
            className="icon-tag"
            style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}
          >
            <Thermometer className="size-5" />
          </div>
          <div>
            <h2>Detailed Environmental Analysis</h2>
            <p className="sub">
              Microclimate readings & provisional thermal index •{' '}
              <span className="badge warn" style={{ padding: '1px 6px', fontSize: '10.5px' }}>
                Simulated Data
              </span>
            </p>
          </div>
        </div>

        <span className="badge ok">
          Provisional THI: {env.thiIndex} ({env.thiStatus})
        </span>
      </div>

      {/* Deep Metric Grids */}
      <div className="mini-grid mt-4">
        {/* Temp Min/Max */}
        <div className="mini-metric">
          <div className="label">
            <span>24h Temp Range</span>
            <Thermometer className="size-3.5" style={{ color: 'var(--warn)' }} />
          </div>
          <div className="value">
            {env.tempMin24h}°C – {env.tempMax24h}°C
          </div>
          <div className="note">Avg: {env.tempAvg24h}°C</div>
        </div>

        {/* Humidity Min/Max */}
        <div className="mini-metric">
          <div className="label">
            <span>24h Humidity Range</span>
            <Droplets className="size-3.5" style={{ color: 'var(--blue)' }} />
          </div>
          <div className="value">
            {env.humidityMin24h}% – {env.humidityMax24h}%
          </div>
          <div className="note">Avg: {env.humidityAvg24h}%</div>
        </div>

        {/* Dew Point */}
        <div className="mini-metric">
          <div className="label">
            <span>Dew Point</span>
            <Droplets className="size-3.5" style={{ color: 'var(--blue)' }} />
          </div>
          <div className="value">{env.dewPoint}</div>
          <div className="note">Condensation risk: Low</div>
        </div>

        {/* THI Score */}
        <div className="mini-metric">
          <div className="label">
            <span>Thermal Index (THI)</span>
            <Gauge className="size-3.5" style={{ color: 'var(--ok)' }} />
          </div>
          <div className="value">{env.thiIndex}</div>
          <div className="note" style={{ color: 'var(--ok)', fontWeight: 600 }}>Standard comfort band</div>
        </div>
      </div>

      {/* Sensor Calibration & Disclaimer notice */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-xs sub"
        style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}
      >
        <span className="flex items-center gap-1.5">
          <Compass className="size-3.5" style={{ color: 'var(--muted)' }} />
          <span>Last simulated calibration: {env.sensorCalibrationDate}</span>
        </span>
        <span className="text-[11px] sub">
          Provisional baseline target: 22.0°C – 30.0°C / 50% – 70% RH
        </span>
      </div>
    </section>
  )
}
