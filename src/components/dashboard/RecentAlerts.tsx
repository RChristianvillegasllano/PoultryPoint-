import { useState } from 'react'
import { Link } from 'react-router'
import {
  Bell,
  Volume2,
  Footprints,
  Thermometer,
  Cpu,
  ArrowRight,
  AlertCircle,
  Info,
} from 'lucide-react'
import type { AlertItem, Severity } from '../../types/dashboard'

interface RecentAlertsProps {
  alerts: AlertItem[]
}

export default function RecentAlerts({ alerts }: RecentAlertsProps) {
  const [filter, setFilter] = useState<'all' | 'warning' | 'info'>('all')

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'all') return true
    return alert.severity === filter
  })

  const getCategoryIcon = (category: AlertItem['category']) => {
    switch (category) {
      case 'sound':
        return Volume2
      case 'movement':
        return Footprints
      case 'environment':
        return Thermometer
      case 'system':
      default:
        return Cpu
    }
  }

  const getSeverityBadge = (severity: Severity) => {
    switch (severity) {
      case 'warning':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          dot: 'bg-amber-500',
          icon: AlertCircle,
          label: 'Warning',
        }
      case 'critical':
        return {
          bg: 'bg-rose-50 border-rose-200 text-rose-800',
          dot: 'bg-rose-500',
          icon: AlertCircle,
          label: 'Critical',
        }
      case 'info':
      default:
        return {
          bg: 'bg-blue-50 border-blue-200 text-blue-800',
          dot: 'bg-blue-500',
          icon: Info,
          label: 'Info',
        }
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Bell className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Recent Alerts & Notifications
              </h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {alerts.length}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Diagnostic notifications •{' '}
              <span className="font-medium text-amber-700">Simulated events</span>
            </p>
          </div>
        </div>

        {/* Filter chips & View all link */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center rounded-xl bg-slate-100 p-1">
            {(['all', 'warning', 'info'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                  filter === type
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <Link
            to="/alerts"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-emerald-800 transition"
          >
            <span>All alerts</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Alert list */}
      <div className="mt-4 space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
            No alerts matching current filter.
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const Icon = getCategoryIcon(alert.category)
            const badge = getSeverityBadge(alert.severity)

            return (
              <article
                key={alert.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-4 transition hover:border-slate-300 hover:shadow-xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {alert.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge.bg}`}
                      >
                        <span className={`size-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {alert.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0 sm:flex-col sm:items-end sm:gap-1 shrink-0">
                  <span className="text-[11px] font-medium text-slate-400">
                    {alert.time}
                  </span>
                  <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200/60">
                    Simulated
                  </span>
                </div>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}

