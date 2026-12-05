import { useState, useMemo, useCallback } from 'react'
import { coops, SOUND_CATEGORIES, ACTIVITY_CATEGORIES, POULTRY_ALERTS } from '../data/coopData'
import type { CoopData } from '../types/poultryPoint'
import ThemeToggle from '../components/common/ThemeToggle'
import { AnimatedNumber } from '../components/common/AnimatedNumber'
import { PoultryWordmark } from '../components/common/PoultryLogo'
import { LiveClockBadge } from '../components/dashboard/LiveClockBadge'
import { LiveWaveformCard } from '../components/dashboard/LiveWaveformCard'
import { TemperatureSoundChart } from '../components/dashboard/TemperatureSoundChart'

export default function Home() {
  const [selectedCoopId, setSelectedCoopId] = useState<string>('C')

  const currentCoop: CoopData = useMemo(() => {
    return coops.find((c) => c.id === selectedCoopId) || coops[2]
  }, [selectedCoopId])

  const statusColor =
    currentCoop.status === 'bad'
      ? 'var(--bad)'
      : currentCoop.status === 'warn'
      ? 'var(--warn)'
      : 'var(--ok)'

  const scrollToCoops = useCallback(() => {
    const el = document.getElementById('coops-section')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return (
    <div>
      {/* Top Header */}
      <header className="top">
        <div>
          <h1>
            <PoultryWordmark />
          </h1>
          <p>Sound, behavior and temperature across your coops</p>
        </div>
        <div className="tools">
          <LiveClockBadge />
          <ThemeToggle />
        </div>
      </header>

      {/* 12-Column Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Hero Alert & Live Audio Card */}
        <section className="card hero" aria-label="Summary">
          <div key={`hero-info-${selectedCoopId}`} className="swap-transition">
            <h2>
              {currentCoop.status === 'bad'
                ? `${currentCoop.name} needs your attention`
                : currentCoop.status === 'warn'
                ? `${currentCoop.name} has elevated activity`
                : `${currentCoop.name} is operating normally`}
            </h2>
            <p>
              {currentCoop.id === 'C'
                ? 'The chickens sound stressed and it’s hot inside. Coop B has some coughing. A and D are fine.'
                : currentCoop.id === 'B'
                ? 'Coughing frequency detected above normal baseline. Environmental fans active. Coops A, C, and D stable.'
                : 'Flock acoustic activity and thermal comfort are within nominal thresholds. All feeders and drinkers uniform.'}
            </p>
            <button
              className="btn"
              onClick={scrollToCoops}
            >
              Open {currentCoop.name}
            </button>
          </div>
          <LiveWaveformCard currentCoop={currentCoop} statusColor={statusColor} />
        </section>

        {/* 4 Quick Stat Cards */}
        <article className={`card stat ${currentCoop.status}`}>
          <div className="k">
            <i></i>Sound
          </div>
          <div key={`stat-sound-${selectedCoopId}`} className="swap-transition">
            <div className="v">
              {currentCoop.status === 'bad'
                ? 'Distress'
                : currentCoop.status === 'warn'
                ? 'Coughing'
                : 'Normal'}
            </div>
            <div className="sub">
              <AnimatedNumber value={currentCoop.ev.length} /> abnormal sound{currentCoop.ev.length === 1 ? '' : 's'} today
            </div>
          </div>
        </article>

        <article className="card stat warn">
          <div className="k">
            <i></i>Behavior
          </div>
          <div key={`stat-behav-${selectedCoopId}`} className="swap-transition">
            <div className="v">
              {currentCoop.a.pant > 10 ? 'Panting' : currentCoop.a.huddle > 5 ? 'Huddling' : 'Active'}
            </div>
            <div className="sub">2 coops flagged</div>
          </div>
        </article>

        <article
          className={`card stat ${
            currentCoop.t > 30 ? 'warn' : currentCoop.t < 22 ? 'warn' : 'ok'
          }`}
        >
          <div className="k">
            <i></i>Temperature
          </div>
          <div key={`stat-temp-${selectedCoopId}`} className="swap-transition">
            <div className="v">
              <AnimatedNumber value={currentCoop.t} decimals={1} unit="°C" />
            </div>
            <div className="sub">{currentCoop.name} · ideal 24–29°C</div>
          </div>
        </article>

        <article className="card stat ok">
          <div className="k">
            <i></i>Activity
          </div>
          <div key={`stat-act-${selectedCoopId}`} className="swap-transition">
            <div className="v">
              <AnimatedNumber
                value={currentCoop.a.feed + currentCoop.a.drink + currentCoop.a.move}
                unit="% active"
              />
            </div>
            <div className="sub">Feeding, drinking, moving</div>
          </div>
        </article>

        {/* 24-Hour Temperature and Abnormal Sounds Chart (Isolated 60fps Morphing) */}
        <TemperatureSoundChart
          coops={coops}
          selectedCoopId={selectedCoopId}
          onSelectCoop={setSelectedCoopId}
          currentCoop={currentCoop}
        />

        {/* Needs Attention / Alerts List */}
        <section className="card alerts-card" aria-label="Alerts">
          <div className="head">
            <h2>Needs attention</h2>
            <span className="sub">{POULTRY_ALERTS.length} open</span>
          </div>
          {POULTRY_ALERTS.map((alert) => (
            <div key={alert.id} className="al">
              <span
                className="d"
                style={{
                  background:
                    alert.status === 'bad' ? 'var(--bad)' : 'var(--warn)',
                }}
              ></span>
              <div>
                <b>{alert.title}</b>
                <span>{alert.description}</span>
              </div>
              <time>{alert.timeAgo}</time>
            </div>
          ))}
        </section>

        {/* What it sounds like (Sound Mix) */}
        <section className="card mix-card" aria-label="Sound">
          <div className="head">
            <h2>What it sounds like</h2>
            <span key={`sub-mix-${selectedCoopId}`} className="sub swap-transition">
              {currentCoop.name} · last hour
            </span>
          </div>
          <div>
            {SOUND_CATEGORIES.map(({ label, key, color }) => (
              <div key={key} className="mrow">
                <span>{label}</span>
                <div className="track">
                  <i
                    style={{
                      width: `${currentCoop.s[key]}%`,
                      background: color,
                    }}
                  ></i>
                </div>
                <b>
                  <AnimatedNumber value={currentCoop.s[key]} unit="%" />
                </b>
              </div>
            ))}
          </div>
        </section>

        {/* What the birds are doing (Behavior Stack & Legend) */}
        <section className="card behav-card" aria-label="Behavior">
          <div className="head">
            <h2>What the birds are doing</h2>
            <span key={`sub-behav-${selectedCoopId}`} className="sub swap-transition">
              {currentCoop.name} · last hour
            </span>
          </div>
          <div className="stack">
            {ACTIVITY_CATEGORIES.map(({ label, key, color }) => (
              <i
                key={key}
                title={`${label}: ${currentCoop.a[key]}%`}
                style={{
                  width: `${currentCoop.a[key]}%`,
                  background: color,
                }}
              ></i>
            ))}
          </div>
          <div className="bleg">
            {ACTIVITY_CATEGORIES.map(({ label, key, color }) => (
              <span key={key}>
                <i style={{ background: color }}></i>
                {label}
                <b>
                  <AnimatedNumber value={currentCoop.a[key]} unit="%" />
                </b>
              </span>
            ))}
          </div>
        </section>

        {/* Coops Overview Selection Grid */}
        <section
          id="coops-section"
          className="card coops-card"
          aria-label="Coops"
        >
          <div className="head">
            <h2>Coops</h2>
            <span className="sub">Select one to update the charts above</span>
          </div>
          <div className="cgrid">
            {coops.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`coop ${c.id === selectedCoopId ? 'active' : ''}`}
                aria-pressed={c.id === selectedCoopId}
                onClick={() => setSelectedCoopId(c.id)}
              >
                <div className="r">
                  <h3>{c.name}</h3>
                  <span className={`badge ${c.status}`}>{c.label}</span>
                </div>
                <div className="stats">
                  <div>
                    <b>{c.t}°C</b>temp
                  </div>
                  <div>
                    <b>{c.ev.length}</b>odd sounds
                  </div>
                  <div>
                    <b>{c.a.pant + c.a.huddle}%</b>stress
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
