import { Sliders, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { mockDetailedStats } from '../../data/mockData'

export default function ProvisionalThresholdsCard() {
  const thresh = mockDetailedStats.provisionalThresholds

  return (
    <section className="card">
      <div className="head">
        <div className="flex items-center gap-2.5">
          <div
            className="icon-tag"
            style={{ background: 'var(--sage)', color: 'var(--ink)' }}
          >
            <Sliders className="size-5" />
          </div>
          <div>
            <h2>Configurable Provisional Thresholds</h2>
            <p className="sub">
              User-adjustable alert benchmarks •{' '}
              <span className="badge warn" style={{ padding: '1px 6px', fontSize: '10.5px' }}>
                Provisional Parameters
              </span>
            </p>
          </div>
        </div>

        <span className="badge ok flex items-center gap-1">
          <CheckCircle2 className="size-3" />
          Profile: Standard Broiler Demo
        </span>
      </div>

      {/* Threshold Parameter Grid */}
      <div className="mini-grid mt-4">
        <div className="mini-metric">
          <span className="label">Target Temperature</span>
          <div className="value" style={{ fontSize: '17px' }}>
            {thresh.tempMin}°C – {thresh.tempMax}°C
          </div>
          <span className="note">Alert triggers outside this band</span>
        </div>

        <div className="mini-metric">
          <span className="label">Target Relative Humidity</span>
          <div className="value" style={{ fontSize: '17px' }}>
            {thresh.humidityMin}% – {thresh.humidityMax}%
          </div>
          <span className="note">Ventilation fan advisory zone</span>
        </div>

        <div className="mini-metric">
          <span className="label">Sound Event Threshold</span>
          <div className="value" style={{ fontSize: '17px', color: '#9B5DE5' }}>
            &gt; {thresh.soundAlert} score
          </div>
          <span className="note">Flag sudden acoustic surges</span>
        </div>

        <div className="mini-metric">
          <span className="label">Movement Event Threshold</span>
          <div className="value" style={{ fontSize: '17px', color: 'var(--ok)' }}>
            &gt; {thresh.movementAlert} score
          </div>
          <span className="note">Flag sudden dispersal changes</span>
        </div>
      </div>

      {/* Regulatory / Clinical Guardrail Disclaimer */}
      <div className="alert-banner warn mt-4">
        <ShieldAlert className="size-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p style={{ fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
            Provisional Reference & Non-Clinical Notice
          </p>
          <p className="leading-relaxed" style={{ margin: 0, color: 'var(--ink)' }}>
            All displayed threshold ranges are user-configurable software parameters created for development and interface testing. They are <strong>not veterinarian-approved clinical criteria</strong>. This system does not diagnose or classify chickens as healthy, sick, or infected. Consult a licensed poultry veterinarian or agronomist for flock health assessments.
          </p>
        </div>
      </div>
    </section>
  )
}
