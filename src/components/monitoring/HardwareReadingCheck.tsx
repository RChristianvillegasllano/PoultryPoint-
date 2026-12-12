import { t } from '../../data/language'
import { useRef, useState } from 'react'
import { Radio } from 'lucide-react'
import type { HardwareReading } from '../../data/authApi'
import { useAuth } from '../../context/useAuth'
import { withMinimumDuration } from '../../data/loading'
import ProcessingSpinner from '../common/ProcessingSpinner'

const measurements = [
  ['temperature', 'Temperature', '°C'],
  ['humidity', 'Humidity', '%'],
  ['sound', 'Sound', '/100'],
  ['movement', 'Movement', '/100'],
] as const

export default function HardwareReadingCheck() {
  const { offline, checkHardwareReading } = useAuth()
  const [reading, setReading] = useState<HardwareReading | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const checking = useRef(false)

  async function checkGateway() {
    if (offline || checking.current) return
    checking.current = true
    setBusy(true)
    setReading(null)
    setMessage('Checking for a reading…')
    try {
      const latest = await withMinimumDuration(checkHardwareReading)
      setReading(latest)
      setMessage(latest ? `${t('Measured')} ${new Date(latest.recorded_at).toLocaleString(document.documentElement.lang)}` : 'Waiting for the first gateway reading.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not check the gateway.')
    } finally {
      checking.current = false
      setBusy(false)
    }
  }

  return (
    <div className="settings-card brand-card">
      <button type="button" className="settings-row settings-action settings-hardware-check" onClick={checkGateway} disabled={offline || busy}>
        <span className="settings-icon">{busy ? <ProcessingSpinner /> : <Radio aria-hidden="true" />}</span>
        <span className="settings-copy">
          <strong>{t("Check LoRa gateway")}</strong>
          <span>{t("House 1 hardware test")}</span>
        </span>
      </button>
      <p className="settings-hardware-status" role="status">{t(!busy && offline ? 'Reconnect to check the gateway.' : message)}</p>
      {reading && (
        <dl className="profile-summary">
          {measurements.map(([key, label, unit]) => reading[key] === null ? null : (
            <div key={key}><dt>{t(label)}</dt><dd>{reading[key]}{t(unit)}</dd></div>
          ))}
        </dl>
      )}
    </div>
  )
}
