import { t } from '../data/language'
import { ArrowLeft, Fan, Lightbulb, TriangleAlert, Wind } from 'lucide-react'
import type { HouseControl, HouseControls, HouseResponseAlert } from '../data/houseResponse'
import './houseResponse.css'

const controls = [
  { id: 'fan', label: 'Circulation fan', icon: Fan },
  { id: 'exhaust', label: 'Exhaust fan', icon: Wind },
  { id: 'light', label: 'Alert light', icon: Lightbulb },
] as const

export function HouseAlertReadings({ alerts }: { alerts: HouseResponseAlert[] }) {
  return (
    <ul className="house-alert-readings">
      {alerts.map(({ metric, label, reading, limit, unit, outside }) => (
        <li key={metric}>
          <strong>{t(label)} <small>{t("· alert ")}{t(outside)} {limit}{t(unit === '/100' ? '' : unit)}</small></strong>
          <span>{t("Current reading: ")}{reading}{t(unit === '/100' ? ' out of 100' : unit)}</span>
        </li>
      ))}
    </ul>
  )
}

export default function HouseResponse({
  alerts, devices, steps, reviewed, onBack, onToggle, onReview,
}: {
  alerts: HouseResponseAlert[]
  devices?: HouseControls
  steps: string[]
  reviewed: boolean
  onBack: () => void
  onToggle: (control: HouseControl) => void
  onReview: () => void
}) {
  return (
    <div className="house-response">
      <button type="button" className="response-back brand-secondary" onClick={onBack}>
        <ArrowLeft aria-hidden="true" />{t(" Back")}</button>
      <section className="response-alerts brand-card" aria-labelledby="response-alert-heading">
        <h2 id="response-alert-heading"><TriangleAlert size={22} aria-hidden="true" />{t(" Active alerts")}</h2>
        <HouseAlertReadings alerts={alerts} />
      </section>

      {steps.length > 0 && (
        <section className="response-guide brand-card" aria-labelledby="response-guide-heading">
          <h2 id="response-guide-heading">{t("What to do now")}</h2>
          <ul>{steps.map((step) => <li key={step}>{t(step)}</li>)}</ul>
        </section>
      )}

      {devices && <section className="response-equipment brand-card" aria-labelledby="response-equipment-heading" aria-describedby="response-preview-description">
        <h2 id="response-equipment-heading">{t("Equipment")}</h2>
        <p id="response-preview-description">{t("Simulation mode. These controls change the preview only.")}</p>
        <div className="response-control-list brand-inset">
          {controls.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className="response-control" role="switch"
              aria-label={label} aria-checked={devices[id]} onClick={() => onToggle(id)}>
              <span className="response-device-icon"><Icon aria-hidden="true" /></span>
              <span className="response-control-label">{t(label)}</span>
              <span className="response-control-status" aria-hidden="true">{t(devices[id] ? 'On' : 'Off')}</span>
              <span className="response-switch" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>}

      <div className="response-review">
        <button type="button" className="brand-primary" onClick={onReview} disabled={reviewed}>
          {t(reviewed ? 'Alerts reviewed' : 'Mark as reviewed')}
        </button>
        <p>{t("Alerts stay active while readings are outside their limits.")}</p>
      </div>
    </div>
  )
}
