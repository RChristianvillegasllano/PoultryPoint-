import { Bell, CheckCircle2, Sliders } from 'lucide-react'
import { POULTRY_ALERTS } from '../data/coopData'
import { mockAlerts } from '../data/mockData'

export default function Alerts() {
  return (
    <div className="mon-stack">
      <header className="top">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="ev-badge warn">
              <Bell className="size-3 animate-pulse" />
              Alert Center
            </span>
            <span className="sub">Real-Time Rule Triggers & Logs</span>
          </div>
          <h1>System Alerts & Advisories</h1>
          <p>Automated threshold notifications, flock behavioral alerts, and sensor logs</p>
        </div>

        <div className="tools">
          <div className="pill">
            <Sliders className="size-4" style={{ color: 'var(--accent)' }} />
            <span>Automated Rules</span>
            <span className="badge ok">Active</span>
          </div>
        </div>
      </header>

      {/* Presentation Banner */}
      <div className="alert-banner ok">
        <CheckCircle2 className="size-5 shrink-0 mt-0.5" />
        <div>
          <b style={{ display: 'block', color: 'var(--ink)' }}>Demonstration Prototype Status</b>
          <p style={{ margin: 0, color: 'var(--ink)', fontSize: '13px' }}>
            Alerts below simulate rule engine triggers based on continuous temperature thresholds, acoustic spike detection (&gt;75/100), and flock dispersal anomalies.
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Active House Alerts */}
        <section className="card" style={{ gridColumn: 'span 7' }} aria-label="Active Alerts">
          <div className="head">
            <h2>Active Coop Alerts ({POULTRY_ALERTS.length})</h2>
            <span className="sub">Requiring attention</span>
          </div>
          <div>
            {POULTRY_ALERTS.map((alert) => (
              <div key={alert.id} className="al">
                <span
                  className="d"
                  style={{
                    background: alert.status === 'bad' ? 'var(--bad)' : 'var(--warn)',
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div className="flex items-center justify-between">
                    <b>{alert.title}</b>
                    <span className="sub" style={{ fontSize: '12px' }}>{alert.timeAgo}</span>
                  </div>
                  <span>{alert.description}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Telemetry Log */}
        <section className="card" style={{ gridColumn: 'span 5' }} aria-label="Telemetry Logs">
          <div className="head">
            <h2>Telemetry Event Feed</h2>
            <span className="sub">Zone A-1 Cluster</span>
          </div>
          <div className="space-y-3">
            {mockAlerts.map((alt) => (
              <div
                key={alt.id}
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                  borderRadius: '14px',
                  padding: '12px 14px',
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`badge ${alt.severity === 'warning' ? 'warn' : 'ok'}`} style={{ fontSize: '11px' }}>
                    {alt.category.toUpperCase()}
                  </span>
                  <span className="sub text-[11.5px]">{alt.time}</span>
                </div>
                <b style={{ fontSize: '13.5px', display: 'block', color: 'var(--ink)' }}>{alt.title}</b>
                <p className="sub text-[12px] mt-1" style={{ margin: '4px 0 0' }}>{alt.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
