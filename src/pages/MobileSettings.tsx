import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Fingerprint, LogOut, Moon, Pencil, Shield, Type, UserRound, Wifi, WifiOff } from 'lucide-react'
import type { Account, AccountProfileInput } from '../data/authApi'
import { deviceSessionInfo, fingerprintCanceled, hasDeviceSession } from '../data/deviceSession'
import type { DeviceSessionInfo } from '../data/deviceSession'
import ProfileEditDialog from '../components/common/ProfileEditDialog'
import ProfileSummary from '../components/common/ProfileSummary'
import './settings.css'

export default function MobileSettings({
  account, dark, largeText, offline, onToggleTheme, onTextSize, onPrivacy, onSaveProfile, onSetFingerprint, onLogout,
}: {
  account: Account
  dark: boolean
  largeText: boolean
  offline: boolean
  onToggleTheme: () => void
  onTextSize: (large: boolean) => void
  onPrivacy: () => void
  onSaveProfile: (details: AccountProfileInput) => Promise<void>
  onSetFingerprint: (enabled: boolean) => Promise<void>
  onLogout: () => void
}) {
  const logoutDialog = useRef<HTMLDialogElement>(null)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [deviceInfo, setDeviceInfo] = useState<DeviceSessionInfo | null>(null)
  const [fingerprintBusy, setFingerprintBusy] = useState(false)
  const [fingerprintError, setFingerprintError] = useState('')

  useEffect(() => {
    if (!hasDeviceSession()) return
    let mounted = true
    void deviceSessionInfo().then((info) => { if (mounted) setDeviceInfo(info) }).catch(() => {})
    return () => { mounted = false }
  }, [])

  async function toggleFingerprint() {
    if (!deviceInfo || fingerprintBusy) return
    const enable = !deviceInfo.locked
    setFingerprintBusy(true)
    setFingerprintError('')
    try {
      await onSetFingerprint(enable)
      setDeviceInfo(await deviceSessionInfo())
    } catch (error) {
      if (!fingerprintCanceled(error)) {
        setFingerprintError(error instanceof Error ? error.message : 'Could not change fingerprint sign-in. Try again.')
      }
    } finally {
      setFingerprintBusy(false)
    }
  }

  return (
    <div className="settings">
      <section className="settings-group" aria-labelledby="settings-account">
        <h2 id="settings-account">Account</h2>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-icon settings-avatar"><UserRound aria-hidden="true" /></span>
            <div className="settings-copy">
              <strong>{account.full_name}</strong>
              {account.email && <span>{account.email}</span>}
              {account.phone_number && <span>{account.phone_number}</span>}
            </div>
          </div>
          <ProfileSummary account={account} />
          <button type="button" className="settings-row settings-action settings-profile-edit"
            disabled={offline} aria-describedby={offline ? 'settings-offline-profile' : undefined}
            onClick={() => { setSaved(false); setEditing(true) }}>
            <span className="settings-icon"><Pencil aria-hidden="true" /></span>
            <strong className="settings-copy">Edit profile</strong>
            <ChevronRight className="settings-chevron" aria-hidden="true" />
          </button>
        </div>
        {offline && <p className="settings-profile-status" id="settings-offline-profile">Reconnect to edit your saved profile.</p>}
        {saved && <p className="settings-profile-status" role="status">Profile saved.</p>}
        {editing && <ProfileEditDialog account={account} onSave={onSaveProfile}
          onClose={(updated) => { setEditing(false); setSaved(updated) }} />}
      </section>

      {(deviceInfo?.fingerprint || deviceInfo?.locked) && (
        <section className="settings-group" aria-labelledby="settings-sign-in">
          <h2 id="settings-sign-in">Sign-in</h2>
          <div className="settings-card">
            <button type="button" className="settings-row settings-action" onClick={toggleFingerprint}
              disabled={fingerprintBusy} aria-labelledby="settings-fingerprint-label" aria-describedby="settings-fingerprint-hint">
              <span className="settings-icon"><Fingerprint aria-hidden="true" /></span>
              <span className="settings-copy">
                <strong id="settings-fingerprint-label">
                  {fingerprintBusy ? 'One moment…' : deviceInfo.locked ? 'Turn off fingerprint login' : 'Set up fingerprint login'}
                </strong>
                <span id="settings-fingerprint-hint" role="status">
                  {deviceInfo.locked ? 'On. Turning it off clears saved sign-in on this phone.' : 'Use your fingerprint the next time you open the app.'}
                </span>
              </span>
              <ChevronRight className="settings-chevron" aria-hidden="true" />
            </button>
          </div>
          {fingerprintError && <p className="settings-profile-status" role="alert">{fingerprintError}</p>}
        </section>
      )}

      <section className="settings-group" aria-labelledby="settings-display">
        <h2 id="settings-display">Display</h2>
        <div className="settings-card">
          <button type="button" className="settings-row settings-action" role="switch"
            aria-checked={dark} aria-labelledby="settings-dark-label" onClick={onToggleTheme}>
            <span className="settings-icon"><Moon aria-hidden="true" /></span>
            <strong id="settings-dark-label" className="settings-copy">Dark mode</strong>
            <span className="settings-switch" aria-hidden="true" />
          </button>
          <fieldset className="settings-size">
            <legend><Type aria-hidden="true" /> Text size</legend>
            <div className="settings-size-options">
              {([false, true] as const).map((large) => (
                <label key={String(large)}>
                  <input className="sr-only" type="radio" name="settings-text-size" checked={largeText === large}
                    onChange={() => onTextSize(large)} />
                  <span>{large ? 'Large' : 'Normal'}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </section>

      <section className="settings-group" aria-labelledby="settings-monitoring">
        <h2 id="settings-monitoring">Monitoring</h2>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-icon">{offline ? <WifiOff aria-hidden="true" /> : <Wifi aria-hidden="true" />}</span>
            <span className="settings-copy">
              <strong>Connection</strong>
              <span role="status">{offline ? 'Offline · saved profile and sample readings available' : 'Online'}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="settings-group" aria-labelledby="settings-about">
        <h2 id="settings-about">About</h2>
        <div className="settings-card">
          <button type="button" className="settings-row settings-action" onClick={onPrivacy}>
            <span className="settings-icon"><Shield aria-hidden="true" /></span>
            <strong className="settings-copy">Privacy policy</strong>
            <ChevronRight className="settings-chevron" aria-hidden="true" />
          </button>
        </div>
      </section>

      <button type="button" className="settings-card settings-row settings-action settings-logout"
        onClick={() => logoutDialog.current?.showModal()}>
        <span className="settings-icon"><LogOut aria-hidden="true" /></span>
        <strong className="settings-copy">Log out</strong>
      </button>
      <p className="settings-version">PoultryPoint v1.0</p>

      <dialog ref={logoutDialog} className="settings-dialog" aria-labelledby="settings-logout-title"
        aria-describedby="settings-logout-description">
        <h2 id="settings-logout-title">Log out of PoultryPoint?</h2>
        <p id="settings-logout-description">You’ll need to log in again to open the dashboard.</p>
        <form method="dialog" className="settings-dialog-actions">
          <button type="submit" autoFocus>Cancel</button>
          <button type="button" className="settings-confirm" onClick={onLogout}>Log out</button>
        </form>
      </dialog>
    </div>
  )
}
