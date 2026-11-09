import { useState, useEffect, useRef, memo } from 'react'
import type { CoopData } from '../../types/poultryPoint'

interface LiveWaveformCardProps {
  currentCoop: CoopData
  statusColor: string
}

function LiveWaveformCardComponent({ currentCoop, statusColor }: LiveWaveformCardProps) {
  const [liveDb, setLiveDb] = useState<number>(currentCoop.db)
  const [waveHeights, setWaveHeights] = useState<number[]>(() =>
    Array.from({ length: 48 }, () => 14)
  )

  const animRef = useRef<number>(0)

  useEffect(() => {
    let lastTime = 0

    const animate = (timestamp: number) => {
      if (timestamp - lastTime > 140) {
        lastTime = timestamp
        setWaveHeights(
          Array.from({ length: 48 }, (_, i) => {
            const spike =
              currentCoop.status === 'bad' && Math.random() < 0.18 ? 0.6 : 0
            return (
              6 +
              Math.min(
                66,
                (Math.random() * 0.5 + 0.15 + spike) * currentCoop.amp * 70 +
                  Math.sin(i / 3 + Date.now() / 400) * 4 * currentCoop.amp
              )
            )
          })
        )
        setLiveDb(Math.round(currentCoop.db + Math.random() * 4))
      }
      animRef.current = requestAnimationFrame(animate)
    }

    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [currentCoop])

  return (
    <div className="listen">
      <div className="r">
        <span key={`listen-to-${currentCoop.id}`} className="swap-transition">
          Listening to {currentCoop.name}
        </span>
        <span className="db">
          <span>{liveDb}</span>
          <small>dB</small>
        </span>
      </div>
      <svg
        className="wave-svg"
        viewBox="0 0 480 74"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {waveHeights.map((h, i) => (
          <rect
            key={i}
            x={i * 10 + 2}
            y={(74 - h) / 2}
            width="6"
            height={h}
            rx="3"
            fill={statusColor}
          />
        ))}
      </svg>
      <div key={`listen-st-${currentCoop.id}`} className="sub swap-transition">
        Sound state: {currentCoop.st}
      </div>
    </div>
  )
}

export const LiveWaveformCard = memo(LiveWaveformCardComponent)

