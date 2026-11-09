import { WifiOff, AlertTriangle, Clock, MapPin, Sparkles } from 'lucide-react'
import type { MonitoringData } from '../../types/dashboard'

interface MonitoringStatusProps {
  data: MonitoringData
}

export default function MonitoringStatus({ data }: MonitoringStatusProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Simulation Warning Banner */}
      <div className="alert-banner warn">
        <div
          className="icon-tag"
          style={{ background: 'var(--warn)', color: '#FFFFFF' }}
        >
          <AlertTriangle className="size-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="badge warn flex items-center gap-1.5">
              <Sparkles className="size-3" />
              Simulation Mode
            </span>
            <span className="sub">Development Mock Environment</span>
          </div>
          <p style={{ margin: 0, color: 'var(--ink)' }}>
            All metrics, activity scores, and telemetry streams shown below are simulated for interface validation. Physical ESP32 / LoRaWAN sensors are not currently transmitting.
          </p>
        </div>
      </div>

      {/* Facility & Hardware Status Card */}
      <div className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="icon-tag"
            style={{ background: 'var(--sage)', color: 'var(--ok)' }}
          >
            <MapPin className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 style={{ fontSize: '17px', fontWeight: 600 }}>{data.areaName}</h3>
              <span className="badge ok">Zone A-1</span>
            </div>
            <p className="sub flex items-center gap-1.5 mt-0.5">
              <Clock className="size-3.5" />
              <span>Simulated data timestamp: {data.lastUpdated}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0" style={{ borderColor: 'var(--line)' }}>
          <div className="pill" style={{ padding: '5px 12px', fontSize: '12.5px' }}>
            <WifiOff className="size-3.5" style={{ color: 'var(--muted)' }} />
            <span style={{ color: 'var(--muted)' }}>Physical Link Offline</span>
          </div>

          <span className="badge ok flex items-center gap-1.5" style={{ padding: '6px 12px' }}>
            <span className="beacon-dot ok"></span>
            Mock Stream Active
          </span>
        </div>
      </div>
    </div>
  )
}
