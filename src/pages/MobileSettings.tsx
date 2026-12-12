import { t, usesDownloadedLanguage } from '../data/language'
import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Fingerprint, LogOut, Moon, Pencil, Shield, TriangleAlert, Type, Wifi, WifiOff } from 'lucide-react'
import type { Account } from '../data/authApi'
import { useAuth } from '../context/useAuth'
import { deviceSessionInfo, fingerprintCanceled, hasDeviceSession } from '../data/deviceSession'
import type { DeviceSessionInfo } from '../data/deviceSession'
import ProfileEditDialog from '../components/common/ProfileEditDialog'
import ProfileSummary from '../components/common/ProfileSummary'
import ProcessingSpinner from '../components/common/ProcessingSpinner'
import HardwareReadingCheck from '../components/monitoring/HardwareReadingCheck'
import { PoultryLogoIcon } from '../components/common/PoultryLogo'
import { apiRequest } from '../data/apiClient'
import { displayPhoneNumber } from '../data/accountProfile'
import { withMinimumDuration } from '../data/loading'
import './settings.css'

export default function MobileSettings({
  account, dark, largeText, onToggleTheme, onTextSize, onPrivacy,
}: {
  account: Account
  dark: boolean
  largeText: boolean
  onToggleTheme: () => void
  onTextSize: (large: boolean) => void
  onPrivacy: () => void
}) {
  const { offline, saveProfile, setFingerprintSignIn, logout } = useAuth()
  const logoutDialog = useRef<HTMLDialogElement>(null)
  const logoutPending = useRef(false)
  const fingerprintPending = useRef(false)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [deviceInfo, setDeviceInfo] = useState<DeviceSessionInfo | null>(null)
  const [fingerprintBusy, setFingerprintBusy] = useState(false)
  const [fingerprintError, setFingerprintError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    if (!hasDeviceSession()) return
    let mounted = true
    void deviceSessionInfo().then((info) => { if (mounted) setDeviceInfo(info) }).catch(() => {})
    return () => { mounted = false }
  }, [])

  const [backendStatus, setBackendStatus] = useState('Checking connection')
  const [lastResponse, setLastResponse] = useState(() => sessionStorage.getItem('pp_backend_last_ok'))
  useEffect(() => {
    let active = true
    async function check() {
      try {
        const result = await apiRequest<{ status: string }>('/api/health', { method: 'GET', timeout: 5000 })
        if (!active) return
        if (result.status !== 'ok') throw new Error('Unexpected health response')
        const timestamp = new Date().toISOString()
        setLastResponse(timestamp)
        sessionStorage.setItem('pp_backend_last_ok', timestamp)
        setBackendStatus('Reachable')
      } catch {
        if (active) setBackendStatus('Unreachable')
      }
    }
    void check()
    const timer = window.setInterval(check, 30000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  async function toggleFingerprint() {
    if (!deviceInfo || fingerprintPending.current) return
    const enable = !deviceInfo.locked
    fingerprintPending.current = true
    setFingerprintBusy(true)
    setFingerprintError('')
    try {
      const updated = await withMinimumDuration(async () => {
        await setFingerprintSignIn(enable)
        return deviceSessionInfo()
      })
      setDeviceInfo(updated)
    } catch (error) {
      if (!fingerprintCanceled(error)) {
        setFingerprintError(error instanceof Error ? error.message : 'Could not change fingerprint sign-in. Try again.')
      }
    } finally {
      fingerprintPending.current = false
      setFingerprintBusy(false)
    }
  }

  async function confirmLogout() {
    if (logoutPending.current) return
    logoutPending.current = true
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      logoutPending.current = false
      setLoggingOut(false)
    }
  }

  return (
    <div className="settings">
      <section className="settings-group" aria-labelledby="settings-account">
        <h2 id="settings-account">{t("Account")}</h2>
        <div className="settings-card brand-card">
          <div className="settings-row">
            <span className="settings-avatar"><PoultryLogoIcon size="100%" /></span>
            <div className="settings-copy">
              <strong>{account.full_name}</strong>
              {account.email && <span>{account.email}</span>}
              {account.phone_number && <span>{t(displayPhoneNumber(account.phone_number))}</span>}
            </div>
          </div>
          <ProfileSummary account={account} />
          <button type="button" className="settings-row settings-action settings-profile-edit"
            disabled={offline} aria-describedby={offline ? 'settings-offline-profile' : undefined}
            onClick={() => { setSaved(false); setEditing(true) }}>
            <span className="settings-icon"><Pencil aria-hidden="true" /></span>
            <strong className="settings-copy">{t("Edit profile")}</strong>
            <ChevronRight className="settings-chevron" aria-hidden="true" />
          </button>
        </div>
        {offline && <p className="settings-profile-status" id="settings-offline-profile">{t("Reconnect to edit your saved profile.")}</p>}
        {saved && <p className="settings-profile-status" role="status">{t("Profile saved.")}</p>}
        {editing && <ProfileEditDialog account={account} onSave={saveProfile}
          onClose={(updated) => { setEditing(false); setSaved(updated) }} />}
      </section>

      {(deviceInfo?.fingerprint || deviceInfo?.locked) && (
        <section className="settings-group" aria-labelledby="settings-sign-in">
          <h2 id="settings-sign-in">{t("Sign-in")}</h2>
          <div className="settings-card brand-card">
            <button type="button" className="settings-row settings-action settings-fingerprint" onClick={toggleFingerprint}
              disabled={fingerprintBusy} aria-labelledby="settings-fingerprint-label" aria-describedby="settings-fingerprint-hint">
              <span className="settings-icon">{fingerprintBusy ? <ProcessingSpinner /> : <Fingerprint aria-hidden="true" />}</span>
              <span className="settings-copy">
                <strong id="settings-fingerprint-label">
                  {t(deviceInfo.locked ? 'Turn off fingerprint login' : 'Set up fingerprint login')}
                </strong>
                <span id="settings-fingerprint-hint" role="status">
                  {t(fingerprintBusy ? 'Updating fingerprint sign-in…' : deviceInfo.locked
                    ? 'On. Turning it off clears saved sign-in on this phone.' : 'Use your fingerprint the next time you open the app.')}
                </span>
              </span>
              <ChevronRight className="settings-chevron" aria-hidden="true" />
            </button>
          </div>
          {fingerprintError && <p className="settings-profile-status brand-notice" data-tone="alert" role="alert">
            <TriangleAlert size={20} aria-hidden="true" />{t(fingerprintError)}
          </p>}
        </section>
      )}

      <section className="settings-group" aria-labelledby="settings-display">
        <h2 id="settings-display">{t("Display")}</h2>
        <div className="settings-card brand-card">
          <button type="button" className="settings-row settings-action" role="switch"
            aria-checked={dark} aria-labelledby="settings-dark-label" onClick={onToggleTheme}>
            <span className="settings-icon"><Moon aria-hidden="true" /></span>
            <strong id="settings-dark-label" className="settings-copy">{t("Dark mode")}</strong>
            <span className="settings-switch" aria-hidden="true" />
          </button>
          <fieldset className="settings-size">
            <legend><Type aria-hidden="true" />{t(" Text size")}</legend>
            <div className="settings-size-options brand-inset">
              {([false, true] as const).map((large) => (
                <label key={String(large)}>
                  <input className="sr-only" type="radio" name="settings-text-size" checked={largeText === large}
                    onChange={() => onTextSize(large)} />
                  <span>{t(large ? 'Large' : 'Normal')}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </section>

      <section className="settings-group" aria-labelledby="settings-monitoring">
        <h2 id="settings-monitoring">{t("Monitoring")}</h2>
        <div className="settings-card brand-card">
          <div className="settings-row">
            <span className="settings-icon">{backendStatus === 'Unreachable' ? <WifiOff aria-hidden="true" /> : <Wifi aria-hidden="true" />}</span>
            <span className="settings-copy">
              <strong>{t("PC backend")}</strong>
              <span role="status">{t(backendStatus)}{t(" · ")}{t(lastResponse ? `${t('Last successful response')} ${new Date(lastResponse).toLocaleString(document.documentElement.lang)}` : 'No successful check yet')}</span>
            </span>
          </div>
        </div>
        {account.role === 'admin' && <HardwareReadingCheck />}
      </section>

      <section className="settings-group" aria-labelledby="settings-about">
        <h2 id="settings-about">{t("About")}</h2>
        <div className="settings-card brand-card">
          <button type="button" className="settings-row settings-action" onClick={onPrivacy}>
            <span className="settings-icon"><Shield aria-hidden="true" /></span>
            <strong className="settings-copy">{t("Privacy policy")}</strong>
            <ChevronRight className="settings-chevron" aria-hidden="true" />
          </button>
        </div>
      </section>

      <button type="button" className="settings-card brand-card settings-row settings-action settings-logout"
        onClick={() => logoutDialog.current?.showModal()}>
        <span className="settings-icon"><LogOut aria-hidden="true" /></span>
        <strong className="settings-copy">{t("Log out")}</strong>
      </button>
      {usesDownloadedLanguage() && <p className="settings-version" lang="en">Translated by Google</p>}
      <p className="settings-version">{t("PoultryPoint v")}{t(import.meta.env.APP_VERSION)}</p>

      <dialog ref={logoutDialog} className="settings-dialog brand-card" aria-labelledby="settings-logout-title"
        aria-describedby="settings-logout-description" onCancel={(event) => { if (logoutPending.current) event.preventDefault() }}>
        <h2 id="settings-logout-title">{t("Log out of PoultryPoint?")}</h2>
        <p id="settings-logout-description">{t("You’ll need to log in again to open the dashboard.")}</p>
        <form method="dialog" className="settings-dialog-actions">
          <button type="submit" className="brand-secondary" disabled={loggingOut} autoFocus>{t("Cancel")}</button>
          <button type="button" className="settings-confirm" disabled={loggingOut} onClick={confirmLogout}>
            <span aria-live="polite">{t(loggingOut ? 'Logging out…' : 'Log out')}</span>
            {loggingOut && <ProcessingSpinner />}
          </button>
        </form>
      </dialog>
    </div>
  )
}
