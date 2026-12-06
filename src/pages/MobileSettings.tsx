import { useRef, useState } from 'react'
import { ChevronRight, LogOut, Moon, Pencil, Shield, Type, UserRound, WifiOff } from 'lucide-react'
import type { Account, AccountProfileInput } from '../data/authApi'
import ProfileEditDialog from '../components/common/ProfileEditDialog'
import ProfileSummary from '../components/common/ProfileSummary'
import './settings.css'

export default function MobileSettings({
  account, dark, largeText, offline, onToggleTheme, onTextSize, onToggleOffline, onPrivacy, onSaveProfile, onLogout,
}: {
  account: Account
  dark: boolean
  largeText: boolean
  offline: boolean
  onToggleTheme: () => void
  onTextSize: (large: boolean) => void
  onToggleOffline: () => void
  onPrivacy: () => void
  onSaveProfile: (details: AccountProfileInput) => Promise<void>
  onLogout: () => void
}) {
  const logoutDialog = useRef<HTMLDialogElement>(null)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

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
            onClick={() => { setSaved(false); setEditing(true) }}>
            <span className="settings-icon"><Pencil aria-hidden="true" /></span>
            <strong className="settings-copy">Edit profile</strong>
            <ChevronRight className="settings-chevron" aria-hidden="true" />
          </button>
        </div>
        {saved && <p className="settings-profile-status" role="status">Profile saved.</p>}
        {editing && <ProfileEditDialog account={account} onSave={onSaveProfile}
          onClose={(updated) => { setEditing(false); setSaved(updated) }} />}
      </section>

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
          <button type="button" className="settings-row settings-action" role="switch" aria-checked={offline}
            aria-labelledby="settings-offline-label" aria-describedby="settings-offline-description"
            onClick={onToggleOffline}>
            <span className="settings-icon"><WifiOff aria-hidden="true" /></span>
            <span className="settings-copy">
              <strong id="settings-offline-label">Offline preview</strong>
              <span id="settings-offline-description">Simulate a lost connection with sample readings.</span>
            </span>
            <span className="settings-switch" aria-hidden="true" />
          </button>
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
