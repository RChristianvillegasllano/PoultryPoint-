import { Volume2, AudioWaveform, AlertCircle, Info } from 'lucide-react'
import { mockDetailedStats } from '../../data/mockData'

interface SoundDetailProps {
  score?: number
  peakScore?: number
  bursts?: number
}

export default function SoundDetail({ score, peakScore, bursts }: SoundDetailProps) {
  const sound = mockDetailedStats.sound
  const currentScore = score ?? sound.currentScore
  const peak = peakScore ?? sound.peakScore24h
  const burstsCount = bursts ?? sound.burstEventsCount

  return (
    <section className="card">
      <div className="head">
        <div className="flex items-center gap-2.5">
          <div
            className="icon-tag"
            style={{ background: 'rgba(155, 93, 229, 0.15)', color: '#9B5DE5' }}
          >
            <Volume2 className="size-5" />
          </div>
          <div>
            <h2>Sound Activity Telemetry</h2>
            <p className="sub">
              Acoustic frequency distribution & vocalization energy •{' '}
              <span className="badge warn" style={{ padding: '1px 6px', fontSize: '10.5px' }}>
                Simulated Data
              </span>
            </p>
          </div>
        </div>

        <span className="badge ok">
          Provisional Threshold: 75
        </span>
      </div>

      {/* Explanation Banner */}
      <div
        className="mt-3 rounded-xl p-3 flex items-start gap-2.5"
        style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}
      >
        <Info className="size-4 shrink-0 mt-0.5" style={{ color: '#9B5DE5' }} />
        <p className="sub text-[12px] leading-relaxed" style={{ margin: 0 }}>
          <strong>How Sound Score Works (0–100):</strong> Evaluates ambient noise intensity and vocal patterns using acoustic sensors. Values <strong>0–40</strong> indicate quiet flock rest, <strong>40–74</strong> represent routine eating/drinking chatter, and <strong>≥75</strong> flag elevated distress or acoustic surges requiring keeper inspection.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="mini-grid mt-4">
        <div className="mini-metric">
          <span className="label">Current Score</span>
          <div className="value" style={{ color: currentScore >= 75 ? 'var(--bad)' : 'inherit' }}>
            {currentScore}
          </div>
          <span className="note">Intensity scale: 0–100</span>
        </div>

        <div className="mini-metric">
          <span className="label">24h Peak Score</span>
          <div className="value" style={{ color: 'var(--warn)' }}>{peak}</div>
          <span className="note">Recorded at {sound.peakTime}</span>
        </div>

        <div className="mini-metric">
          <span className="label">24h Baseline Avg</span>
          <div className="value">{sound.baselineAvg}</div>
          <span className="note">Nominal flock chatter</span>
        </div>

        <div className="mini-metric">
          <span className="label">Acoustic Bursts</span>
          <div className="value">{burstsCount}</div>
          <span className="note">Short sudden rises (&gt;70)</span>
        </div>
      </div>

      {/* Acoustic Frequency Band Breakdown */}
      <div
        className="mt-4 rounded-xl p-4"
        style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
            <AudioWaveform className="size-4" style={{ color: '#9B5DE5' }} />
            Frequency Band Telemetry (Simulated Breakdown)
          </span>
          <span className="sub font-normal">Relative Power (0–100)</span>
        </div>

        <div className="space-y-3 pt-3">
          {sound.frequencyBands.map((band) => (
            <div key={band.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{band.name}</span>
                <span style={{ color: 'var(--ink)', fontWeight: 700 }}>{band.score}/100</span>
              </div>
              <div className="track">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${band.score}%`, background: '#9B5DE5' }}
                />
              </div>
              <p className="sub text-[10.5px]">{band.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Non-clinical Disclaimer Footer */}
      <div className="alert-banner warn mt-4">
        <AlertCircle className="size-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed" style={{ margin: 0 }}>
          <strong>Provisional Threshold Note:</strong> The sound activity threshold of 75 is a software testing parameter to flag potential noise events. It is not a clinical respiratory illness assessment, veterinary diagnostic, or animal disease classification.
        </p>
      </div>
    </section>
  )
}
