import { ArrowLeft, Fan, Lightbulb, TriangleAlert, Wind } from 'lucide-react'
import type { HouseControl, HouseControls, HouseResponseAlert } from '../data/houseResponse'
import './houseResponse.css'

const controls = [
  { id: 'fan', label: 'Circulation fan', icon: Fan },
  { id: 'exhaust', label: 'Exhaust fan', icon: Wind },
  { id: 'light', label: 'Alert light', icon: Lightbulb },
] as const

export default function HouseResponse({
  alerts, devices, reviewed, onBack, onToggle, onReview,
}: {
  alerts: HouseResponseAlert[]
  devices: HouseControls
  reviewed: boolean
  onBack: () => void
  onToggle: (control: HouseControl) => void
  onReview: () => void
}) {
  return (
    <div className="house-response">
      <button type="button" className="response-back" onClick={onBack}>
        <ArrowLeft aria-hidden="true" /> Back
      </button>
      <section className="response-alerts" aria-labelledby="response-alert-heading">
        <h2 id="response-alert-heading"><TriangleAlert aria-hidden="true" /> Active alerts</h2>
        <ul>
          {alerts.map(({ metric, label, reading, limit, unit }) => (
            <li key={metric}>
              <strong>{label}</strong>
              <span>{reading}{unit} · alert limit {limit}{unit}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="response-equipment" aria-labelledby="response-equipment-heading" aria-describedby="response-preview-description">
        <h2 id="response-equipment-heading">Equipment</h2>
        <p id="response-preview-description">Simulation mode. These controls change the preview only.</p>
        <div className="response-control-list">
          {controls.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className="response-control" role="switch"
              aria-label={label} aria-checked={devices[id]} onClick={() => onToggle(id)}>
              <span className="response-device-icon"><Icon aria-hidden="true" /></span>
              <span className="response-control-label">{label}</span>
              <span className="response-control-status" aria-hidden="true">{devices[id] ? 'On' : 'Off'}</span>
              <span className="response-switch" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <div className="response-review">
        <button type="button" onClick={onReview} disabled={reviewed}>
          {reviewed ? 'Alert reviewed' : 'Mark as reviewed'}
        </button>
        <p>The alert stays active while the reading is above its limit.</p>
      </div>
    </div>
  )
}
