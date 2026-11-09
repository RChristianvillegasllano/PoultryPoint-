import { Cpu, WifiOff, BatteryCharging, Radio, RefreshCw } from 'lucide-react'
import { mockDetailedStats } from '../../data/mockData'

export default function HardwareDiagnosticCard() {
  const hw = mockDetailedStats.hardwareNode

  return (
    <section className="card">
      <div className="head">
        <div className="flex items-center gap-2.5">
          <div
            className="icon-tag"
            style={{ background: 'var(--sage)', color: 'var(--ink)' }}
          >
            <Cpu className="size-5" />
          </div>
          <div>
            <h2>Hardware & Telemetry Node Diagnostics</h2>
            <p className="sub">
              Sensor cluster telemetry status •{' '}
              <span className="badge warn" style={{ padding: '1px 6px', fontSize: '10.5px' }}>
                Simulated Target Node
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="pill" style={{ padding: '4px 10px', fontSize: '11.5px' }}>
            <WifiOff className="size-3.5" style={{ color: 'var(--muted)' }} />
            <span className="sub">Physical Link Offline</span>
          </div>
          <span className="badge warn">Simulated</span>
        </div>
      </div>

      <div className="mini-grid mt-4">
        <div className="mini-metric">
          <span className="label">Node Identifier</span>
          <div className="value" style={{ fontSize: '16px' }}>{hw.nodeId}</div>
          <span className="note">Firmware: {hw.firmware}</span>
        </div>

        <div className="mini-metric">
          <div className="label">
            <span>Node Battery</span>
            <BatteryCharging className="size-3.5" style={{ color: 'var(--ok)' }} />
          </div>
          <div className="value" style={{ fontSize: '16px' }}>{hw.battery}</div>
          <span className="note" style={{ color: 'var(--ok)', fontWeight: 600 }}>Nominal voltage</span>
        </div>

        <div className="mini-metric">
          <div className="label">
            <span>Radio Signal (RSSI)</span>
            <Radio className="size-3.5" style={{ color: 'var(--blue)' }} />
          </div>
          <div className="value" style={{ fontSize: '16px' }}>{hw.rssi}</div>
          <span className="note" style={{ color: 'var(--blue)' }}>Target signal strength</span>
        </div>

        <div className="mini-metric">
          <div className="label">
            <span>Reporting Interval</span>
            <RefreshCw className="size-3.5" style={{ color: 'var(--muted)' }} />
          </div>
          <div className="value" style={{ fontSize: '16px' }}>{hw.transmissionInterval}</div>
          <span className="note">Protocol: {hw.protocol}</span>
        </div>
      </div>
    </section>
  )
}
