import { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { TrendingUp, Calendar } from 'lucide-react'
import type { HistoricalReading } from '../../types/dashboard'

export type TimeRangeOption = '6h' | '12h' | '24h' | '7d'

interface EnvironmentChartProps {
  data: HistoricalReading[]
  selectedRange?: TimeRangeOption
  onRangeChange?: (range: TimeRangeOption) => void
  showRangeSelector?: boolean
  title?: string
  subtitle?: string
}

type ViewMode = 'environment' | 'behavior'

export default function EnvironmentChart({
  data,
  selectedRange = '24h',
  onRangeChange,
  showRangeSelector = false,
  title,
  subtitle,
}: EnvironmentChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('environment')

  const timeRanges: TimeRangeOption[] = ['6h', '12h', '24h', '7d']

  return (
    <section className="card">
      {/* Header and Controls */}
      <div className="head">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="icon-tag"
              style={{ background: 'var(--sage)', color: 'var(--ok)' }}
            >
              <TrendingUp className="size-4" />
            </div>
            <h2>
              {title ||
                (viewMode === 'environment'
                  ? `Environmental Trends (${selectedRange})`
                  : `Flock Activity Trends (${selectedRange})`)}
            </h2>
          </div>
          <p className="sub mt-1">
            {subtitle || (
              <>
                Continuous telemetry analysis •{' '}
                <span className="badge warn" style={{ padding: '1px 6px', fontSize: '10.5px' }}>
                  Simulated history
                </span>
              </>
            )}
          </p>
        </div>

        {/* View and Range Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {showRangeSelector && onRangeChange && (
            <div
              style={{
                display: 'inline-flex',
                background: 'var(--bg)',
                borderRadius: '999px',
                padding: '3px',
                border: '1px solid var(--line)',
              }}
            >
              {timeRanges.map((range) => {
                const isActive = selectedRange === range
                return (
                  <button
                    key={range}
                    type="button"
                    onClick={() => onRangeChange(range)}
                    style={{
                      border: 0,
                      background: isActive ? 'var(--surface)' : 'transparent',
                      color: isActive ? 'var(--ink)' : 'var(--muted)',
                      fontWeight: isActive ? 700 : 500,
                      padding: '4px 11px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {range}
                  </button>
                )
              })}
            </div>
          )}

          {/* View Toggle Buttons */}
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--bg)',
              borderRadius: '999px',
              padding: '3px',
              border: '1px solid var(--line)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('environment')}
              style={{
                border: 0,
                background: viewMode === 'environment' ? 'var(--surface)' : 'transparent',
                color: viewMode === 'environment' ? 'var(--ink)' : 'var(--muted)',
                fontWeight: viewMode === 'environment' ? 700 : 500,
                padding: '4px 13px',
                borderRadius: '999px',
                fontSize: '12px',
                boxShadow: viewMode === 'environment' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Temp & Humidity
            </button>
            <button
              type="button"
              onClick={() => setViewMode('behavior')}
              style={{
                border: 0,
                background: viewMode === 'behavior' ? 'var(--surface)' : 'transparent',
                color: viewMode === 'behavior' ? 'var(--ink)' : 'var(--muted)',
                fontWeight: viewMode === 'behavior' ? 700 : 500,
                padding: '4px 13px',
                borderRadius: '999px',
                fontSize: '12px',
                boxShadow: viewMode === 'behavior' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Sound & Movement
            </button>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="mt-5 h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'environment' ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--warn)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--warn)" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="humidityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--blue)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--blue)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: 'var(--muted)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--line)' }}
              />
              <YAxis
                yAxisId="temp"
                domain={[20, 35]}
                tick={{ fontSize: 11, fill: 'var(--warn)' }}
                unit="°C"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="humidity"
                orientation="right"
                domain={[40, 90]}
                tick={{ fontSize: 11, fill: 'var(--blue)' }}
                unit="%"
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div
                        style={{
                          background: 'var(--surface)',
                          border: '1px solid var(--line)',
                          borderRadius: '12px',
                          padding: '10px 14px',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                          fontSize: '12px',
                        }}
                      >
                        <p style={{ fontWeight: 700, color: 'var(--ink)', margin: '0 0 6px' }}>
                          {label} (Simulated)
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, color: 'var(--warn)' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--warn)' }} />
                            Temperature: <b>{payload[0]?.value}°C</b>
                          </p>
                          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, color: 'var(--blue)' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)' }} />
                            Humidity: <b>{payload[1]?.value}%</b>
                          </p>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: 10, fontSize: 12 }}
                formatter={(value) => (
                  <span style={{ color: 'var(--ink)', fontWeight: 500 }}>
                    {value === 'temperature' ? 'Temperature (°C)' : 'Relative Humidity (%)'}
                  </span>
                )}
              />
              <Area
                yAxisId="temp"
                type="monotone"
                dataKey="temperature"
                name="temperature"
                stroke="var(--warn)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Area
                yAxisId="humidity"
                type="monotone"
                dataKey="humidity"
                name="humidity"
                stroke="var(--blue)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#humidityGradient)"
              />
            </AreaChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="soundGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9B5DE5" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#9B5DE5" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="movementGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--ok)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--ok)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: 'var(--muted)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--line)' }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: 'var(--muted)' }}
                unit=" pt"
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div
                        style={{
                          background: 'var(--surface)',
                          border: '1px solid var(--line)',
                          borderRadius: '12px',
                          padding: '10px 14px',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                          fontSize: '12px',
                        }}
                      >
                        <p style={{ fontWeight: 700, color: 'var(--ink)', margin: '0 0 6px' }}>
                          {label} (Simulated)
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, color: '#9B5DE5' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#9B5DE5' }} />
                            Sound Score: <b>{payload[0]?.value}</b>
                          </p>
                          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, color: 'var(--ok)' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)' }} />
                            Movement Score: <b>{payload[1]?.value}</b>
                          </p>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: 10, fontSize: 12 }}
                formatter={(value) => (
                  <span style={{ color: 'var(--ink)', fontWeight: 500 }}>
                    {value === 'sound' ? 'Sound Activity (0–100)' : 'Movement Activity (0–100)'}
                  </span>
                )}
              />
              <Area
                type="monotone"
                dataKey="sound"
                name="sound"
                stroke="#9B5DE5"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#soundGradient)"
              />
              <Area
                type="monotone"
                dataKey="movement"
                name="movement"
                stroke="var(--ok)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#movementGradient)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Footer info note */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 text-xs sub"
        style={{ borderTop: '1px solid var(--line)' }}
      >
        <span className="flex items-center gap-1.5">
          <Calendar className="size-3.5" />
          Range: {selectedRange.toUpperCase()} (simulated telemetry cycle)
        </span>
        <span className="sub text-[11px]">
          Provisional reference range: 22°C – 30°C / 50% – 70% RH
        </span>
      </div>
    </section>
  )
}
