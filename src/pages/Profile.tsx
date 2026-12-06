import { useState } from 'react'
import { Link } from 'react-router'
import { User, BellRing, Database, LogOut, Pencil } from 'lucide-react'
import type { Account, AccountProfileInput } from '../data/authApi'
import ProfileEditDialog from '../components/common/ProfileEditDialog'
import ProfileSummary from '../components/common/ProfileSummary'

export default function Profile({ account, onSaveProfile, onLogout }: {
  account: Account
  onSaveProfile: (details: AccountProfileInput) => Promise<void>
  onLogout: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <div className="mon-stack">
      <header className="top">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="ev-badge ok">
              <User className="size-3" />
              User Profile & Configuration
            </span>
          </div>
          <h1>Account & Facility Settings</h1>
          <p>Operator profile, notification preferences, and sensor network parameters</p>
          <Link to="/privacy" style={{ color: 'var(--ok)', fontWeight: 600, fontSize: '14px' }}>
            Privacy policy
          </Link>
        </div>
        <button type="button" className="btn inline-flex! min-h-12 items-center gap-2" onClick={onLogout}>
          <LogOut className="size-4" aria-hidden="true" />
          Log out
        </button>
      </header>

      <div className="dashboard-grid">
        <section className="card" style={{ gridColumn: 'span 6' }}>
          <div className="head">
            <h2>Farm Operator Profile</h2>
          </div>
          <div className="space-y-4 mt-2">
            <div className="mini-metric">
              <span className="label">Full Name</span>
              <div className="value" style={{ fontSize: '18px' }}>{account.full_name}</div>
              {account.email && <span className="note">{account.email}</span>}
              {account.phone_number && <span className="note">{account.phone_number}</span>}
              <ProfileSummary account={account} />
            </div>
            <button type="button" className="btn inline-flex! min-h-12 items-center gap-2"
              onClick={() => { setSaved(false); setEditing(true) }}>
              <Pencil className="size-4" aria-hidden="true" />
              Edit profile
            </button>
            {saved && <p role="status">Profile saved.</p>}
            <div className="mini-metric">
              <span className="label">Monitored Facilities</span>
              <div className="value" style={{ fontSize: '18px' }}>4 Coops (A, B, C, D)</div>
              <span className="note">House 01 & 02 Sensor Hubs Active</span>
            </div>
          </div>
        </section>

        <section className="card" style={{ gridColumn: 'span 6' }}>
          <div className="head">
            <h2>System & Hardware Integration</h2>
            <span className="badge warn">Simulated / Demonstration Mode</span>
          </div>
          <div className="space-y-3 mt-2">
            <div className="mini-metric">
              <div className="label">
                <span>Microcontroller Link (ESP32)</span>
                <Database className="size-3.5" style={{ color: 'var(--muted)' }} />
              </div>
              <div className="value" style={{ fontSize: '16px' }}>MQTT Telemetry Broker</div>
              <span className="note">Hardware integration planned for Phase 2 hardware deployment</span>
            </div>

            <div className="mini-metric">
              <div className="label">
                <span>Alert Notification Gateway</span>
                <BellRing className="size-3.5" style={{ color: 'var(--muted)' }} />
              </div>
              <div className="value" style={{ fontSize: '16px' }}>SMS & Push Notifications</div>
              <span className="note">Active for heat stress (&gt;30°C) and acoustic surges</span>
            </div>
          </div>
        </section>
      </div>
      {editing && <ProfileEditDialog account={account} onSave={onSaveProfile}
        onClose={(updated) => { setEditing(false); setSaved(updated) }} />}
    </div>
  )
}
