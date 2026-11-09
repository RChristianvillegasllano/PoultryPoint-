import type { ComponentType } from 'react'
import { Info, Volume2, Footprints } from 'lucide-react'
import type { ActivityData } from '../../types/dashboard'

interface ActivityCardProps {
  title: string
  activity: ActivityData
  type: 'sound' | 'movement'
}

export default function ActivityCard({
  title,
  activity,
  type,
}: ActivityCardProps) {
  const isSound = type === 'sound'
  const Icon: ComponentType<{ className?: string }> = isSound ? Volume2 : Footprints
  const scorePercent = Math.min(Math.round((activity.value / activity.max) * 100), 100)
  const isElevated = activity.value >= activity.threshold

  return (
    <article className="card flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="icon-tag"
              style={{
                background: isSound ? 'rgba(155, 93, 229, 0.15)' : 'var(--ok-bg)',
                color: isSound ? '#9B5DE5' : 'var(--ok)',
              }}
            >
              <Icon className="size-5" />
            </div>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600 }}>{title}</h3>
              <p className="sub" style={{ fontSize: '11px' }}>
                {isSound ? 'Vocalization & Noise Index' : 'Flock Roaming & Mobility Index'}
              </p>
            </div>
          </div>

          <span className={`badge ${isElevated ? 'warn' : 'ok'}`}>
            {activity.level}
          </span>
        </div>

        {/* Score & Gauge */}
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span
              style={{
                font: '700 32px/1 "Bricolage Grotesque", sans-serif',
                letterSpacing: '-0.02em',
                color: 'var(--ink)',
              }}
            >
              {activity.value}
            </span>
            <span className="sub" style={{ fontSize: '14px', fontWeight: 500 }}>
              / {activity.max}
            </span>
          </div>
          <span className="sub" style={{ fontSize: '12px' }}>
            Alert @ {activity.threshold}
          </span>
        </div>

        {/* Progress bar with alert threshold marker */}
        <div className="relative mt-3">
          <div className="track">
            <i
              style={{
                width: `${scorePercent}%`,
                background: isElevated
                  ? 'var(--warn)'
                  : isSound
                  ? '#9B5DE5'
                  : 'var(--ok)',
              }}
            />
          </div>

          {/* Threshold indicator line */}
          <div
            className="absolute -top-1 bottom-0 w-0.5"
            style={{
              left: `${(activity.threshold / activity.max) * 100}%`,
              background: 'var(--bad)',
            }}
            title={`Alert threshold: ${activity.threshold}`}
          />
        </div>

        {/* Explanation text for panels and evaluators */}
        <p className="sub mt-2 text-[11px] leading-snug">
          {isSound
            ? 'Score 0–100: Acoustic intensity based on microphone frequency & chatter energy.'
            : 'Score 0–100: Spatial mobility based on camera detection & bird dispersal rate.'}
        </p>
      </div>

      <div
        className="mt-4 flex items-center justify-between pt-3 text-[11.5px]"
        style={{ borderTop: '1px solid var(--line)' }}
      >
        <div className="flex items-center gap-1.5 sub">
          <Info className="size-3.5" />
          <span>{isElevated ? 'Above baseline' : 'Nominal flock baseline'}</span>
        </div>
        <span className={`badge ${isElevated ? 'warn' : 'ok'}`} style={{ padding: '2px 8px', fontSize: '10.5px' }}>
          {isElevated ? 'Check House' : 'Active'}
        </span>
      </div>
    </article>
  )
}
