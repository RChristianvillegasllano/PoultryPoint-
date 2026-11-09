import { useState, useEffect, useRef, useMemo, memo } from 'react'
import type { CoopData } from '../../types/poultryPoint'

interface TemperatureSoundChartProps {
  coops: CoopData[]
  selectedCoopId: string
  onSelectCoop: (id: string) => void
  currentCoop: CoopData
}

function TemperatureSoundChartComponent({
  coops,
  selectedCoopId,
  onSelectCoop,
  currentCoop,
}: TemperatureSoundChartProps) {
  // Calculate distinct natural temperature profiles for each coop
  const targetTemps = useMemo(() => {
    return Array.from({ length: 25 }, (_, i) => {
      let val = currentCoop.base
      if (currentCoop.id === 'A') {
        // Coop A: warm morning heater activation, diurnal crest peaking at 29.1°C around 15:00, cooler night
        val += Math.sin(((i - 7) / 24) * Math.PI * 2) * 2.3 + Math.cos(i * 0.75) * 0.4
      } else if (currentCoop.id === 'B') {
        // Coop B: fan modulation ripples, elevated plateau
        val += Math.sin(((i - 9) / 24) * Math.PI * 2) * 1.9 + Math.sin(i * 1.5) * 0.5
      } else if (currentCoop.id === 'C') {
        // Coop C: intense evening thermal spike from 17:00 onwards
        val += Math.sin(((i - 8) / 24) * Math.PI * 2) * 2.2 + (i > 16 ? (i - 16) * 0.42 : 0)
      } else {
        // Coop D: high-efficiency tunnel ventilation, tight nocturnal dip, peak at 13:00, crisp stable drop
        val += Math.sin(((i - 6) / 24) * Math.PI * 2) * 1.6 + Math.sin(i * 1.1) * 0.35 - 0.4
      }
      return +val.toFixed(1)
    })
  }, [currentCoop])

  // Smoothly interpolate temperatures between coop switches
  const [displayTemps, setDisplayTemps] = useState<number[]>(() => targetTemps)
  const currentTempsRef = useRef<number[]>(targetTemps)
  const curveAnimRef = useRef<number>(0)

  useEffect(() => {
    const startTemps = [...currentTempsRef.current]
    const endTemps = targetTemps
    const startTime = performance.now()
    const duration = 380

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      // Ease out cubic
      const t = 1 - Math.pow(1 - progress, 3)

      const interpolated = startTemps.map((startVal, i) => {
        const endVal = endTemps[i]
        return +(startVal + (endVal - startVal) * t).toFixed(2)
      })

      currentTempsRef.current = interpolated
      setDisplayTemps(interpolated)

      if (progress < 1) {
        curveAnimRef.current = requestAnimationFrame(step)
      }
    }

    curveAnimRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(curveAnimRef.current)
  }, [targetTemps])

  // Chart coordinates
  const plotData = useMemo(() => {
    const W = 640
    const H = 220
    const L = 34
    const R = 10
    const T = 12
    const B = 26
    const iw = W - L - R
    const ih = H - T - B

    const getX = (i: number) => L + (i / 24) * iw
    const getY = (v: number) => T + ih - ((v - 22) / 12) * ih

    const pathD = displayTemps
      .map((v, i) => `${i ? 'L' : 'M'}${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`)
      .join(' ')

    const areaD = `${pathD} L${getX(24).toFixed(1)} ${(T + ih).toFixed(1)} L${getX(0).toFixed(1)} ${(T + ih).toFixed(1)} Z`

    return { W, H, L, R, T, B, iw, ih, temps: displayTemps, getX, getY, pathD, areaD }
  }, [displayTemps])

  const activeIndex = coops.findIndex((c) => c.id === selectedCoopId)

  return (
    <section
      className="card chart-card"
      aria-label="Temperature and abnormal sounds"
    >
      <div className="head">
        <div>
          <h2>Temperature and abnormal sounds</h2>
          <div key={`chart-sub-${selectedCoopId}`} className="sub swap-transition chart-sub-row">
            <span>
              Last 24 hours · <b className="font-semibold">{currentCoop.name}</b>
            </span>
            {currentCoop.ev.length === 0 ? (
              <span className="ev-badge ok">
                <span className="beacon-dot ok" />
                Flock quiet · 0 abnormal sounds
              </span>
            ) : (
              <span className={`ev-badge ${currentCoop.status}`}>
                <span className={`beacon-dot ${currentCoop.status}`} />
                {currentCoop.ev.length} abnormal sound{currentCoop.ev.length === 1 ? '' : 's'} flagged
              </span>
            )}
          </div>
        </div>
        <div className="seg" role="group" aria-label="Select coop">
          <span
            className="seg-pill"
            style={{
              transform: `translateX(${activeIndex * 100}%)`,
            }}
            aria-hidden="true"
          />
          {coops.map((c) => (
            <button
              key={c.id}
              aria-pressed={c.id === selectedCoopId}
              className={c.id === selectedCoopId ? 'active' : ''}
              onClick={() => onSelectCoop(c.id)}
            >
              {c.id}
            </button>
          ))}
        </div>
      </div>

      <svg
        className="plot-svg"
        viewBox="0 0 640 220"
        role="img"
        aria-label="Temperature line with abnormal sound events marked"
      >
        <defs>
          <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Ideal temperature comfort range band: 24°C - 29°C */}
        <rect
          x={plotData.L}
          y={plotData.getY(29)}
          width={plotData.iw}
          height={plotData.getY(24) - plotData.getY(29)}
          fill="var(--ok)"
          opacity="0.1"
        />

        {/* Horizontal Grid lines and axis labels */}
        {[24, 28, 32].map((v) => (
          <g key={v}>
            <line
              x1={plotData.L}
              x2={plotData.W - plotData.R}
              y1={plotData.getY(v)}
              y2={plotData.getY(v)}
              stroke="var(--line)"
            />
            <text
              x={plotData.L - 8}
              y={plotData.getY(v) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--muted)"
            >
              {v}°
            </text>
          </g>
        ))}

        {/* X-axis time labels */}
        {[0, 6, 12, 18, 24].map((i) => (
          <text
            key={i}
            x={plotData.getX(i)}
            y={plotData.H - 7}
            textAnchor="middle"
            fontSize="11"
            fill="var(--muted)"
          >
            {String(i % 24).padStart(2, '0')}:00
          </text>
        ))}

        {/* Shaded Area Under Line */}
        <path
          d={plotData.areaD}
          fill="url(#tempAreaGrad)"
          className="telemetry-area"
        />

        {/* Abnormal sound events markers (vertical tick line + circle + pulse ring) */}
        {currentCoop.ev.map((h) => (
          <g key={`ev-${selectedCoopId}-${h}`} className="chart-marker">
            <line
              x1={plotData.getX(h)}
              x2={plotData.getX(h)}
              y1={plotData.getY(plotData.temps[h])}
              y2={plotData.T + plotData.ih}
              stroke="var(--bad)"
              strokeOpacity="0.35"
              strokeWidth="2"
              strokeDasharray="2 2"
            />
            <circle
              cx={plotData.getX(h)}
              cy={plotData.T + plotData.ih - 6}
              r="5"
              fill="var(--bad)"
            />
            <circle
              cx={plotData.getX(h)}
              cy={plotData.T + plotData.ih - 6}
              r="9"
              fill="none"
              stroke="var(--bad)"
              strokeOpacity="0.4"
              strokeWidth="1.5"
              className="marker-pulse-ring"
            />
          </g>
        ))}

        {/* Main temperature line */}
        <path
          d={plotData.pathD}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Telemetry sensory scan pulse sweeping across the path */}
        <path
          key={`sweep-${selectedCoopId}`}
          d={plotData.pathD}
          fill="none"
          stroke="var(--surface)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="telemetry-sweep-glow"
        />

        {/* Current temperature point & label */}
        <circle
          cx={plotData.getX(24)}
          cy={plotData.getY(plotData.temps[24])}
          r="5"
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth="2"
        />
        <text
          x={plotData.getX(24) - 10}
          y={plotData.getY(plotData.temps[24]) - 12}
          textAnchor="end"
          fontSize="12"
          fontWeight="600"
          fill="var(--ink)"
        >
          {plotData.temps[24].toFixed(1)}°C now
        </text>
      </svg>

      <div className="legend">
        <span>
          <i style={{ background: 'var(--accent)' }}></i>Temperature
        </span>
        <span>
          <i style={{ background: 'var(--bad)', borderRadius: '50%' }}></i>
          Abnormal sound
        </span>
        <span>
          <i style={{ background: 'var(--ok)', opacity: 0.35 }}></i>Ideal range
        </span>
      </div>
    </section>
  )
}

export const TemperatureSoundChart = memo(TemperatureSoundChartComponent)

