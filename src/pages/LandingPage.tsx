import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useTheme } from '../context/useTheme'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
import './landing.css'

const apkDownloadUrl = import.meta.env.VITE_APK_DOWNLOAD_URL ?? import.meta.env.LOCAL_APK_DOWNLOAD_URL

interface HouseData {
  sc: number
  ok: boolean
  t: string
  h: string
  s: string
  m: string
  st: string
  n: string
  f1t: string
  f1s: string
  f2t: string
  f2s: string
}

const HOUSE_DATA: Record<string, HouseData> = {
  a: {
    sc: 91,
    ok: true,
    t: '28.5°C',
    h: '64%',
    s: '42',
    m: '58',
    st: 'All good',
    n: 'Nominal temperature & active roaming',
    f1t: '28.5°C',
    f1s: 'Comfortable',
    f2t: 'No alerts',
    f2s: 'Flock is calm',
  },
  b: {
    sc: 65,
    ok: false,
    t: '31.6°C',
    h: '58%',
    s: '60',
    m: '66',
    st: 'Needs a look',
    n: 'Temperature is too warm',
    f1t: '31.6°C',
    f1s: 'Too warm',
    f2t: 'Alert: too warm',
    f2s: 'Turn on the fans',
  },
}

const HOURLY_TEMPS = [
  26.2, 26, 25.8, 25.6, 25.5, 25.7, 26, 26.5, 27, 27.5, 27.9, 28.2, 28.5, 29, 29.4, 29.7, 29.4, 29, 28.5, 28, 27.5, 27, 26.7, 26.4,
]

const ZONES_DEF = [
  { name: 'Feeders', pct: 62 },
  { name: 'Drinkers', pct: 58 },
  { name: 'Resting bays', pct: 49 },
  { name: 'Walkways', pct: 56 },
]

const WAVE_BARS = 52
const WAVE_BAR_SPACING = 400 / WAVE_BARS

function AcousticWaveform() {
  const chart = useRef<SVGSVGElement>(null)
  const visible = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const [heights, setHeights] = useState(() => Array.from({ length: WAVE_BARS }, () => 24))

  useEffect(() => {
    if (!chart.current) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function tick() {
      const time = Date.now() / 450
      setHeights(Array.from({ length: WAVE_BARS }, (_, i) => {
        const peak = Math.sin(i / 9 + time / 2) > 0.85 ? 20 : 0
        const height = (Math.random() * 0.55 + 0.15) * 70 + Math.sin(i / 4 + time) * 10 + peak
        return Math.round(6 + Math.min(66, height))
      }))
    }

    function updateAnimation() {
      if (visible.current && !document.hidden && !reducedMotion.matches) {
        timer.current ??= window.setInterval(tick, 150)
      } else {
        window.clearInterval(timer.current)
        timer.current = undefined
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
      updateAnimation()
    })
    observer.observe(chart.current)
    document.addEventListener('visibilitychange', updateAnimation)
    reducedMotion.addEventListener('change', updateAnimation)

    return () => {
      observer.disconnect()
      window.clearInterval(timer.current)
      timer.current = undefined
      visible.current = false
      document.removeEventListener('visibilitychange', updateAnimation)
      reducedMotion.removeEventListener('change', updateAnimation)
    }
  }, [])

  return (
    <svg ref={chart} className="lp-wave-chart" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
      {heights.map((height, i) => (
        <rect
          key={i}
          x={i * WAVE_BAR_SPACING + 1}
          width={WAVE_BAR_SPACING * 0.6}
          rx={WAVE_BAR_SPACING * 0.3}
          height={height}
          y={(80 - height) / 2}
          fill="var(--g-lp)"
        />
      ))}
    </svg>
  )
}

export default function LandingPage() {
  const { isDarkMode, toggleTheme } = useTheme()
  const [curHouse] = useState<'a' | 'b'>('a')
  const [displayScore, setDisplayScore] = useState<number>(91)
  const bentoScore = 91
  const [scrubIndex, setScrubIndex] = useState<number>(12)
  const [phoneTilt, setPhoneTilt] = useState<{ rx: number; ry: number }>({ rx: 4, ry: -10 })

  const house = HOUSE_DATA[curHouse]

  // Animated comfort score count
  const scoreRef = useRef(displayScore)
  const animIdRef = useRef<number | null>(null)

  useEffect(() => {
    const target = house.sc
    const start = scoreRef.current
    const startTime = performance.now()
    const duration = 900

    const animate = (time: number) => {
      const elapsed = time - startTime
      const progress = Math.min(1, elapsed / duration)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(start + (target - start) * eased)
      setDisplayScore(current)

      if (progress < 1) {
        animIdRef.current = requestAnimationFrame(animate)
      } else {
        scoreRef.current = target
      }
    }
    animIdRef.current = requestAnimationFrame(animate)
    return () => {
      if (animIdRef.current !== null) {
        cancelAnimationFrame(animIdRef.current)
      }
    }
  }, [house.sc])

  // Phone 3D tilt tracking
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setPhoneTilt({
      ry: px * 18 - 6,
      rx: 4 - py * 14,
    })
  }

  // Thermal Chart Coordinates
  const W = 440
  const Ht = 170
  const L = 34
  const R = 10
  const T = 34
  const B = 24
  const iw = W - L - R
  const ih = Ht - T - B
  const n = HOURLY_TEMPS.length - 1

  const getX = (i: number) => L + (i / n) * iw
  const getY = (v: number) => T + ih - ((v - 22) / (32 - 22)) * ih

  const chartPath = HOURLY_TEMPS.map((v, i) => {
    if (i === 0) return `M${getX(0)} ${getY(v).toFixed(1)}`
    const prevX = getX(i - 1)
    const prevY = getY(HOURLY_TEMPS[i - 1])
    const currX = getX(i)
    const currY = getY(v)
    const midX = ((prevX + currX) / 2).toFixed(1)
    return `C${midX} ${prevY.toFixed(1)} ${midX} ${currY.toFixed(1)} ${currX.toFixed(1)} ${currY.toFixed(1)}`
  }).join('')

  const areaPath = `${chartPath}L${getX(n)} ${T + ih}L${getX(0)} ${T + ih}Z`

  const formatHour = (i: number) => {
    if (i === 0) return '12 AM'
    if (i < 12) return `${i} AM`
    if (i === 12) return '12 PM'
    return `${i - 12} PM`
  }

  const handleChartPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const rawX = ((e.clientX - rect.left) / rect.width) * W - L
    const ratio = rawX / iw
    const idx = Math.max(0, Math.min(n, Math.round(ratio * n)))
    setScrubIndex(idx)
  }

  const scrubX = getX(scrubIndex)
  const scrubY = getY(HOURLY_TEMPS[scrubIndex])
  const bubbleX = Math.max(2, Math.min(W - 96, scrubX - 48))

  // Ring gauge offset
  const bentoRingOffset = 301.6 * (1 - bentoScore / 100)

  return (
    <div className="lp-page">
      {/* Top Header / Sticky Navbar */}
      <header className="lp-header">
        <div className="lp-wrap">
          <div className="lp-navbar">
            <a className="lp-brand" href="#top">
              <PoultryLogoIcon size={34} />
              <PoultryWordmark themeMode={isDarkMode ? 'dark' : 'light'} />
            </a>

            <nav className="lp-links" aria-label="Page navigation">
              <a href="#features">Features</a>
              {apkDownloadUrl && <a href="#install">Install</a>}
              {apkDownloadUrl && <a href="#get">Download</a>}
            </nav>

            <div className="lp-nav-actions">
              {apkDownloadUrl && <a className="lp-btn lp-btn-primary lp-btn-sm" href={apkDownloadUrl} download="PoultryPoint.apk">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3v12M7 11l5 5 5-5M5 21h14" />
                </svg>
                <span>Get the app</span>
              </a>}
              <button
                className="lp-icon-btn"
                onClick={toggleTheme}
                aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDarkMode ? (
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24">
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <div className="lp-wrap lp-hero">
          <div className="lp-hero-text">
            {apkDownloadUrl && <span className="lp-badge">
              <span className="lp-ping-dot" />
              Android APK v1.0 ready
            </span>}
            <h1 className="lp-title">
              Smart flock monitoring <span className="lp-gradient-text">right in your pocket.</span>
            </h1>
            <p className="lp-desc">
              Watch house temperature, flock sounds and how the birds move, all from your phone.
              PoultryPoint tells you in plain words when something needs a look.
            </p>
            {apkDownloadUrl && <div className="lp-cta-group">
              <a className="lp-btn lp-btn-primary" href={apkDownloadUrl} download="PoultryPoint.apk">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3v12M7 11l5 5 5-5M5 21h14" />
                </svg>
                <span>Download Android APK</span>
              </a>
              <a className="lp-btn lp-btn-secondary" href="#install">
                <svg viewBox="0 0 24 24">
                  <rect x="7" y="2" width="10" height="20" rx="2" />
                  <path d="M11 18h2" />
                </svg>
                <span>Install instructions</span>
              </a>
            </div>}
            {apkDownloadUrl && <div className="lp-meta-tags">
              <span>Android 9.0+</span>
              <span>Native Android app</span>
            </div>}
          </div>

          {/* Interactive 3D Phone Mockup */}
          <div
            className={`lp-stage ${!house.ok ? 'lp-bad-stage' : ''}`}
            onPointerMove={handleStagePointerMove}
          >
            {/* Floating Card 1 */}
            <div className="lp-float-card lp-f1">
              <span className="lp-fc-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" />
                </svg>
              </span>
              <div>
                <b>{house.f1t}</b>
                <span>{house.f1s}</span>
              </div>
            </div>

            {/* 3D Phone Body */}
            <div
              className="lp-phone-body"
              style={{
                transform: `rotateY(${phoneTilt.ry}deg) rotateX(${phoneTilt.rx}deg)`,
              }}
            >
              <div className="lp-phone-notch" />
              <div className={`lp-phone-screen lp-phone-screen-img ${isDarkMode ? 'screen-light-apk' : 'screen-dark-apk'}`}>
                <img
                  src={isDarkMode ? '/app_home_clean_light.jpg' : '/app_home_clean_dark.jpg'}
                  alt={`PoultryPoint Mobile App (${isDarkMode ? 'Light mode on dark theme' : 'Dark mode on light theme'})`}
                  className="lp-phone-clean-screenshot"
                  loading="eager"
                />
              </div>
            </div>

            {/* Floating Card 2 */}
            <div className="lp-float-card lp-f2">
              <span className="lp-fc-icon">
                <svg viewBox="0 0 24 24">
                  {house.ok ? (
                    <path d="M20 6L9 17l-5-5" />
                  ) : (
                    <>
                      <path d="M12 8v5M12 17h.01" />
                      <path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                    </>
                  )}
                </svg>
              </span>
              <div>
                <b>{house.f2t}</b>
                <span>{house.f2s}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrolling Ticker Strip */}
        <div className="lp-strip" aria-hidden="true">
          <div className="lp-marquee">
            <span>Temperature</span>
            <span>Humidity</span>
            <span>Flock sound</span>
            <span>Movement</span>
            <span>Health alerts</span>
            <span>Comfort score</span>
            <span>Temperature</span>
            <span>Humidity</span>
            <span>Flock sound</span>
            <span>Movement</span>
            <span>Health alerts</span>
            <span>Comfort score</span>
          </div>
        </div>

        {/* Features Bento Grid */}
        <div className="lp-wrap" id="features">
          <section className="lp-section">
            <div className="lp-section-head">
              <div className="lp-eyebrow">Key capabilities</div>
              <h2 className="lp-section-title">Everything your flock is telling you.</h2>
              <p className="lp-section-desc">Four simple views turn heat, sound and movement into answers anyone can understand.</p>
            </div>
            <div className="lp-bento">
              {/* Feature 1: Flock Comfort Index */}
              <article className="lp-card lp-c4">
                <div className="lp-card-icon">
                  <svg viewBox="0 0 24 24">
                    <path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4" />
                  </svg>
                </div>
                <h3>Flock Comfort Index</h3>
                <p>One score from 0 to 100 that combines heat, noise and how the birds spread out.</p>
                <div className="lp-ring2 lp-vis">
                  <svg viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="48" stroke="var(--ln-lp)" />
                    <circle
                      className="lp-arc"
                      cx="60"
                      cy="60"
                      r="48"
                      stroke="var(--g-lp)"
                      strokeDasharray="301.6"
                      strokeDashoffset={bentoRingOffset}
                    />
                  </svg>
                  <div className="lp-ring2-num">
                    <b>{bentoScore}</b>
                    <span>out of 100</span>
                  </div>
                </div>
              </article>

              {/* Feature 2: Thermal Telemetry (Interactive Scrubbable Chart) */}
              <article className="lp-card lp-c8" style={{ ['--c-lp' as string]: 'var(--am-lp)' }}>
                <div className="lp-card-icon">
                  <svg viewBox="0 0 24 24">
                    <path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" />
                  </svg>
                </div>
                <h3>Thermal Telemetry</h3>
                <p>Slide your finger across a 24-hour trend to see the temperature at any hour, with the safe 22–30°C band shaded.</p>
                <div className="lp-vis">
                  <svg
                    className="lp-scrub-chart"
                    viewBox="0 0 440 170"
                    role="img"
                    aria-label="Interactive temperature chart"
                    onPointerMove={handleChartPointerMove}
                  >
                    <defs>
                      <linearGradient id="lp-sg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="var(--am-lp)" stopOpacity=".35" />
                        <stop offset="1" stopColor="var(--am-lp)" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Safe Zone 22-30°C */}
                    <rect
                      x={L}
                      y={getY(30)}
                      width={iw}
                      height={getY(22) - getY(30)}
                      rx="10"
                      fill="var(--g-lp)"
                      opacity=".1"
                    />
                    <text x={L + 8} y={getY(30) + 15} fontSize="11" fontWeight="700" fill="var(--g-lp)">
                      Safe 22–30°C
                    </text>

                    {/* Hour Axis Labels */}
                    {[0, 6, 12, 18, 23].map((i) => (
                      <text
                        key={i}
                        x={getX(i)}
                        y={Ht - 6}
                        textAnchor={i === 0 ? 'start' : i === 23 ? 'end' : 'middle'}
                        fontSize="11"
                        fill="var(--mut-lp)"
                      >
                        {formatHour(i)}
                      </text>
                    ))}

                    {/* Gradient Area & Line */}
                    <path d={areaPath} fill="url(#lp-sg)" />
                    <path d={chartPath} fill="none" stroke="var(--am-lp)" strokeWidth="3.5" strokeLinecap="round" />

                    {/* Indicator & Bubble */}
                    <line
                      x1={scrubX}
                      x2={scrubX}
                      y1={T - 6}
                      y2={T + ih}
                      stroke="var(--am-lp)"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={scrubX}
                      cy={scrubY}
                      r="6.5"
                      fill="var(--s1-lp)"
                      stroke="var(--am-lp)"
                      strokeWidth="3"
                    />
                    <g transform={`translate(${bubbleX}, 2)`}>
                      <rect width="96" height="24" rx="12" fill="var(--ink-lp)" />
                      <text
                        x="48"
                        y="16.5"
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="800"
                        fill="var(--bg-lp)"
                      >
                        {HOURLY_TEMPS[scrubIndex].toFixed(1)}°C · {formatHour(scrubIndex)}
                      </text>
                    </g>
                  </svg>
                  <p className="lp-hint">Touch or hover the chart to scrub through the day.</p>
                </div>
              </article>

              {/* Feature 3: Acoustic Monitoring */}
              <article className="lp-card lp-c7">
                <div className="lp-card-icon">
                  <svg viewBox="0 0 24 24">
                    <path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
                  </svg>
                </div>
                <h3>Acoustic Monitoring</h3>
                <p>Catches sudden noise bursts, coughing and distress calls before they turn into bigger problems.</p>
                <div className="lp-vis">
                  <AcousticWaveform />
                  <div className="lp-tag-row">
                    <span>Noise bursts</span>
                    <span>Coughing</span>
                    <span>Distress calls</span>
                  </div>
                </div>
              </article>

              {/* Feature 4: House & Zone Dispersal */}
              <article className="lp-card lp-c5">
                <div className="lp-card-icon">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <h3>House &amp; Zone Dispersal</h3>
                <p>See where the birds are: feeders, drinkers, resting bays and walkways.</p>
                <div className="lp-zone-grid lp-vis">
                  {ZONES_DEF.map((zone, zIdx) => {
                    const birdCount = Math.round(zone.pct / 6)
                    return (
                      <div key={zone.name} className="lp-pen-card" style={{ ['--p' as string]: zone.pct }}>
                        <span>{zone.name}</span>
                        {Array.from({ length: birdCount }).map((_, bIdx) => {
                          const left = 8 + ((zIdx * 17 + bIdx * 23) % 76)
                          const top = 28 + ((zIdx * 29 + bIdx * 19) % 48)
                          const dx = (((bIdx * 13) % 30) - 15)
                          const dy = (((bIdx * 11) % 16) - 8)
                          const dur = (2 + ((bIdx + zIdx) % 4) * 0.8).toFixed(1)
                          return (
                            <i
                              key={bIdx}
                              className="lp-bird-dot"
                              style={{
                                left: `${left}%`,
                                top: `${top}%`,
                                ['--x' as string]: `${dx}px`,
                                ['--y' as string]: `${dy}px`,
                                ['--d' as string]: `${dur}s`,
                              }}
                            />
                          )
                        })}
                        <b>{zone.pct}%</b>
                      </div>
                    )
                  })}
                </div>
              </article>
            </div>
          </section>
        </div>

        {/* Step-by-Step Installation */}
        {apkDownloadUrl && <div className="lp-wrap" id="install">
          <section className="lp-section">
            <div className="lp-install-head">
              <div>
                <div className="lp-eyebrow">Install</div>
                <h2 className="lp-section-title">Up and running in three steps.</h2>
              </div>
              <span className="lp-install-badge">Android 9.0+ supported</span>
            </div>
            <div className="lp-steps-grid">
              <article className="lp-card lp-step-card">
                <div className="lp-step-num">01</div>
                <h3>Download the APK</h3>
                <p>
                  Tap <b>Download Android APK</b> on your phone, or download it on your computer and send it over by USB or Google Drive.
                </p>
              </article>
              <article className="lp-card lp-step-card">
                <div className="lp-step-num">02</div>
                <h3>Allow unknown apps</h3>
                <p>
                  If Android asks about “Install unknown apps”, switch on <b>Allow from this source</b> in your phone settings.
                </p>
              </article>
              <article className="lp-card lp-step-card">
                <div className="lp-step-num">03</div>
                <h3>Launch PoultryPoint</h3>
                <p>
                  Tap <b>Install</b>, then <b>Open</b>. Your poultry houses are ready to monitor from your home screen.
                </p>
              </article>
            </div>
          </section>
        </div>}

        {/* Final CTA Banner */}
        <div className="lp-wrap">
          {apkDownloadUrl && <div className="lp-final-card" id="get">
            <h2>Check on your flock in seconds.</h2>
            <p>Open PoultryPoint to view your flock dashboard.</p>
            <a className="lp-btn lp-btn-final" href={apkDownloadUrl} download="PoultryPoint.apk">
              <svg viewBox="0 0 24 24">
                <path d="M12 3v12M7 11l5 5 5-5M5 21h14" />
              </svg>
              <span>Download APK now (PoultryPoint.apk)</span>
            </a>
          </div>}
          <footer className="lp-footer">
            <span>© PoultryPoint · Flock microclimate &amp; behavioral monitoring</span>
            <span>
              <Link to="/privacy">Privacy</Link>
              {' · '}
              Demo data shown for illustration
            </span>
          </footer>
        </div>
      </main>
    </div>
  )
}
