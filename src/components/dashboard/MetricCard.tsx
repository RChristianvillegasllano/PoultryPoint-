import type { ComponentType } from 'react'
import { ArrowUpRight, ArrowDownRight, ShieldCheck } from 'lucide-react'
import type { MetricData } from '../../types/dashboard'

interface MetricCardProps {
  title: string
  metric: MetricData
  icon: ComponentType<{ className?: string }>
  accentColor: 'orange' | 'blue'
  subtitle?: string
}

export default function MetricCard({
  title,
  metric,
  icon: Icon,
  accentColor,
  subtitle,
}: MetricCardProps) {
  const isOrange = accentColor === 'orange'
  const isPositiveChange = metric.change.startsWith('+')

  // Calculate percentage within target range for visual range indicator
  const min = metric.targetMin - 4
  const max = metric.targetMax + 4
  const clampedVal = Math.min(Math.max(metric.value, min), max)
  const percent = Math.round(((clampedVal - min) / (max - min)) * 100)

  return (
    <article className="card flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="icon-tag"
              style={{
                background: isOrange ? 'var(--warn-bg)' : 'rgba(76, 143, 201, 0.15)',
                color: isOrange ? 'var(--warn)' : 'var(--blue)',
              }}
            >
              <Icon className="size-5" />
            </div>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600 }}>{title}</h3>
              {subtitle && <p className="sub" style={{ fontSize: '11px' }}>{subtitle}</p>}
            </div>
          </div>

          <span className="badge ok flex items-center gap-1">
            <ShieldCheck className="size-3" />
            Optimal
          </span>
        </div>

        {/* Big value display */}
        <div className="mt-4 flex items-baseline gap-1.5">
          <span
            style={{
              font: '700 32px/1 "Bricolage Grotesque", sans-serif',
              letterSpacing: '-0.02em',
              color: 'var(--ink)',
            }}
          >
            {metric.value}
          </span>
          <span className="sub" style={{ fontSize: '16px', fontWeight: 600 }}>
            {metric.unit}
          </span>
        </div>

        {/* Change / trend note */}
        <div className="mt-1 flex items-center gap-1 text-xs">
          {isPositiveChange ? (
            <ArrowUpRight className="size-3.5" style={{ color: 'var(--warn)' }} />
          ) : (
            <ArrowDownRight className="size-3.5" style={{ color: 'var(--blue)' }} />
          )}
          <span className="sub">{metric.change} vs baseline</span>
        </div>

        {/* Comfort range track */}
        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between text-[11.5px]">
            <span className="sub">Target: {metric.targetMin}–{metric.targetMax}{metric.unit}</span>
            <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{percent}% band</span>
          </div>
          <div className="track">
            <i
              style={{
                width: `${percent}%`,
                background: isOrange ? 'var(--warn)' : 'var(--blue)',
              }}
            />
          </div>
        </div>
      </div>

      <div
        className="mt-4 flex items-center justify-between pt-3 text-[11.5px]"
        style={{ borderTop: '1px solid var(--line)' }}
      >
        <span className="sub">Broiler comfort index</span>
        <span className="badge warn" style={{ padding: '2px 8px', fontSize: '10.5px' }}>
          Simulated
        </span>
      </div>
    </article>
  )
}
