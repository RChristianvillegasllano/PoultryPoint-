import { Footprints, Grid3X3, AlertCircle, Info } from 'lucide-react'
import { mockDetailedStats } from '../../data/mockData'

interface MovementDetailProps {
  score?: number
  peakScore?: number
  quadrants?: Array<{ name: string; score: number; status: string }>
}

export default function MovementDetail({ score, peakScore, quadrants }: MovementDetailProps) {
  const movement = mockDetailedStats.movement
  const currentScore = score ?? movement.currentScore
  const peak = peakScore ?? movement.peakScore24h
  const zoneList = quadrants ?? movement.quadrants

  return (
    <section className="card">
      <div className="head">
        <div className="flex items-center gap-2.5">
          <div
            className="icon-tag"
            style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
          >
            <Footprints className="size-5" />
          </div>
          <div>
            <h2>Activity by Zone & Movement Telemetry</h2>
            <p className="sub">
              Simulated flock mobility levels & zone-by-zone distribution •{' '}
              <span className="badge warn" style={{ padding: '1px 6px', fontSize: '10.5px' }}>
                Simulated Data
              </span>
            </p>
          </div>
        </div>

        <span className="badge ok">
          Provisional Threshold: 80
        </span>
      </div>

      {/* Explanation Banner */}
      <div
        className="mt-3 rounded-xl p-3 flex items-start gap-2.5"
        style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}
      >
        <Info className="size-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
        <p className="sub text-[12px] leading-relaxed" style={{ margin: 0 }}>
          <strong>How Movement Score Works (0–100):</strong> Measures flock motion density and roaming rate across camera/PIR grid sensors. Values <strong>0–35</strong> represent resting periods, <strong>36–79</strong> represent healthy flock roaming/feeding, and <strong>≥80</strong> flag potential agitation or flock panic.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="mini-grid mt-4">
        <div className="mini-metric">
          <span className="label">Current Mobility Score</span>
          <div className="value" style={{ color: currentScore >= 80 ? 'var(--bad)' : 'inherit' }}>
            {currentScore}
          </div>
          <span className="note">Activity index: 0–100</span>
        </div>

        <div className="mini-metric">
          <span className="label">24h Peak Mobility</span>
          <div className="value" style={{ color: 'var(--ok)' }}>{peak}</div>
          <span className="note">Recorded at {movement.peakTime}</span>
        </div>

        <div className="mini-metric">
          <span className="label">Baseline Avg</span>
          <div className="value">{movement.baselineAvg}</div>
          <span className="note">Standard roaming rate</span>
        </div>

        <div className="mini-metric">
          <span className="label">Flock Dispersion</span>
          <div className="value">88%</div>
          <span className="note" style={{ color: 'var(--ok)', fontWeight: 600 }}>Uniform across zones</span>
        </div>
      </div>

      {/* Quadrant Distribution Breakdown - Refined "Activity by Zone" */}
      <div
        className="mt-4 rounded-xl p-4"
        style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
            <Grid3X3 className="size-4" style={{ color: 'var(--ok)' }} />
            Activity by Zone (Simulated Activity Levels)
          </span>
          <span className="sub font-normal">Active vs Resting intensity (0–100)</span>
        </div>

        <p className="sub text-[11px] mt-1 mb-3">
          Values denote simulated flock activity levels in each quadrant, not percentage count of birds physically present.
        </p>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {zoneList.map((quad) => (
            <div
              key={quad.name}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: '12px',
                padding: '12px',
              }}
            >
              <div className="flex items-center justify-between">
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ink)' }}>
                  {quad.name}
                </span>
                <span className="badge ok" style={{ fontSize: '10.5px' }}>
                  {quad.status}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="track flex-1">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${quad.score}%`, background: 'var(--ok)' }}
                  />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                  {quad.score} / 100
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Non-clinical Disclaimer Footer */}
      <div className="alert-banner ok mt-4">
        <AlertCircle className="size-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed" style={{ margin: 0 }}>
          <strong>Provisional Threshold Note:</strong> Movement scores and zone activity metrics reflect simulated camera/sensor activity metrics. They are configurable reference parameters and do not evaluate chicken vitality, veterinary wellness, or clinical pathologies.
        </p>
      </div>
    </section>
  )
}
