import { useEffect, useRef } from 'react'
import { useTheme } from '../context/useTheme'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
import LandingDemo from './LandingDemo'
import './readingsLanding.css'

const apkUrl = import.meta.env.VITE_APK_DOWNLOAD_URL ?? import.meta.env.LOCAL_APK_DOWNLOAD_URL

export default function LandingPage() {
  const { isDarkMode, toggleTheme } = useTheme()
  const page = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!page.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('rh-revealed')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -24px 0px' })
    page.current.querySelectorAll('.rh-block h2, .rh-row, .rh-alert, .rh-steps li, .rh-notes > div, .rh-faq details')
      .forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="readings-home" ref={page}>
      <header className="rh-top">
        <div className="rh-wrap">
          <a className="rh-logo" href="#top" aria-label="PoultryPoint home">
            <PoultryLogoIcon size={32} />
            <PoultryWordmark />
          </a>
          <nav className="rh-nav" aria-label="Primary">
            <a href="#demo">Readings</a>
            <a className="rh-hide-sm" href="#how">How it works</a>
            <a className="rh-hide-sm" href="#faq">Questions</a>
            <a href="#install">Install</a>
            <button className="rh-theme" id="theme" onClick={toggleTheme} aria-pressed={isDarkMode} type="button" aria-label="Switch between light and dark mode">
              <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true" id="themeIcon">{isDarkMode ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></> : <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>}</svg>
            </button>
          </nav>
        </div>
      </header>

      <main id="top">

        <section className="rh-hero">
          <div className="rh-wrap">
            <p className="rh-status-line">House 01 · <b>Everything is in range</b> · Sample data</p>
            <div className="rh-hero-top">
              <div>
                <div className="rh-reading" aria-label="28.5 degrees Celsius">28.5<sup>°C</sup></div>
                <p className="rh-reading-label rh-muted">Temperature in a sample house at 12 PM.</p>
              </div>
              <div className="rh-hero-copy">
                <h1>Check your poultry houses from your phone.</h1>
                <p>See how warm each house is, where the birds are gathering, and whether their sound has changed.</p>
                <div className="rh-hero-actions">
                  <a className="rh-btn rh-btn-main" href="#install">Download for Android</a>
                  <a className="rh-btn rh-btn-line" href="#demo">Explore the demo</a>
                </div>
                <p className="rh-hero-note">Test build for Android 7.0 and later. It needs the backend running on a PC.</p>
              </div>
            </div>

                <LandingDemo />
          </div>
        </section>

        <section className="rh-block">
          <div className="rh-wrap rh-split">
            <div>
              <h2>Four readings for each house</h2>
              <p className="rh-lead">Each house has its own view. Nothing is combined, so you can see which house needs attention.</p>
            </div>
            <div className="rh-rows">
              <div className="rh-row">
                <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/></svg>
                <h3>Temperature</h3>
                <p>Follow changes in house temperature from midnight to noon.</p>
              </div>
              <div className="rh-row">
                <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>
                <h3>Humidity</h3>
                <p>Track how damp or dry the air is in each house.</p>
              </div>
              <div className="rh-row">
                <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>
                <h3>Flock sound</h3>
                <p>Notice when the sound changes, which can point to a problem.</p>
              </div>
              <div className="rh-row">
                <svg className="rh-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8l2 4-2 4-2-4z"/></svg>
                <h3>Bird movement</h3>
                <p>See where birds gather, which helps you check feed, water, and airflow.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rh-block" id="how">
          <div className="rh-wrap rh-split">
            <div>
              <h2>How it fits together</h2>
              <p className="rh-lead">Sensors send readings to a backend on your PC. Your Android phone reads from that backend over the network.</p>
            </div>
            <div className="rh-rows">
              <div className="rh-row">
                <span></span><h3>Sensors</h3><p>Installed in each house, reporting at regular intervals.</p>
              </div>
              <div className="rh-row">
                <span></span><h3>Backend on your PC</h3><p>Keeps the readings and serves them on port 8000.</p>
              </div>
              <div className="rh-row">
                <span></span><h3>Your Android phone</h3><p>Open Preview to see a house, or check alerts on Home when a reading goes out of range.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rh-block">
          <div className="rh-wrap rh-split">
            <div>
              <h2>Alerts when a house needs you</h2>
              <p className="rh-lead">Quiet when every house is in range. Each alert names the house and the reading that changed. These examples are sample alerts.</p>
            </div>
            <div className="rh-alerts">
              <div className="rh-alert">
                <span className="rh-tag rh-warn">Sample alert · 2:14 PM</span>
                <h3>House 02: temperature high</h3>
                <p>The reading went above the limit you set.</p>
              </div>
              <div className="rh-alert">
                <span className="rh-tag rh-ok">Sample alert · 2:40 PM</span>
                <h3>House 01: back in range</h3>
                <p>Temperature returned to the safe range.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rh-block" id="install">
          <div className="rh-wrap rh-install">
            <div>
              <h2 style={{ marginBottom: '28px' }}>Install PoultryPoint</h2>
              <div className="rh-before">
                <h3>Before you sign in, start the backend</h3>
                <p>Start the backend on your PC and forward port 8000 to your phone through Android debugging. The app cannot reach your houses without it.</p>
              </div>
              <ol className="rh-steps">
                <li>
                  <div><b>Open the APK on your phone</b><p>Download it on Android, or copy the file from your computer.</p></div>
                </li>
                <li>
                  <div><b>Allow installation if Android asks</b><p>Choose Allow from this source, then return to the APK.</p></div>
                </li>
                <li>
                  <div><b>Install and open PoultryPoint</b><p>Tap Install, then Open to sign in.</p></div>
                </li>
              </ol>
            </div>

            <aside className="rh-get">
              <h3>Local test build</h3>
              <dl>
                <div><dt>Android version</dt><dd>7.0 or later</dd></div>
                <div><dt>Also needed</dt><dd>The backend running on your PC</dd></div>
                <div><dt>Status</dt><dd>Test build, so expect changes</dd></div>
              </dl>
              {apkUrl ? <a className="rh-btn rh-btn-main" href={apkUrl} download="PoultryPoint.apk">Download Android APK</a> : <small>The APK download is currently unavailable.</small>}
            </aside>
          </div>
        </section>

        <section className="rh-block">
          <div className="rh-wrap">
            <h2 style={{ marginBottom: '32px' }}>What the app needs</h2>
            <div className="rh-notes">
              <div><h3>A backend on your PC</h3><p>The readings come from the backend you run. Keep your PC on while you check the houses.</p></div>
              <div><h3>Your network</h3><p>The phone needs to reach the backend, either over the same network or through port forwarding.</p></div>
              <div><h3>Sign in</h3><p>You sign in to the app before you see house data.</p></div>
            </div>
          </div>
        </section>

        <section className="rh-block rh-faq" id="faq">
          <div className="rh-wrap">
            <h2 style={{ marginBottom: '28px' }}>Questions</h2>
            <details>
              <summary>What is port forwarding?<svg viewBox="0 0 24 24" className="rh-i" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary>
              <p>It sends the backend's port 8000 through Android debugging, so the app on your phone can reach the backend on your PC.</p>
            </details>
            <details>
              <summary>Which Android versions work?<svg viewBox="0 0 24 24" className="rh-i" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary>
              <p>Android 7.0 and later.</p>
            </details>
            <details>
              <summary>What happens if the PC is off?<svg viewBox="0 0 24 24" className="rh-i" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary>
              <p>The backend stores the readings and serves them. While the PC is off, the app can't load new readings.</p>
            </details>
            <details>
              <summary>How do I report a problem?<svg viewBox="0 0 24 24" className="rh-i" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary>
              <p>Contact the person who set up PoultryPoint for your farm with your Android version and what happened.</p>
            </details>
          </div>
        </section>

      </main>

      <footer>
        <div className="rh-wrap">
          <span>PoultryPoint v{import.meta.env.APP_VERSION} test build</span>
          <nav>
            <a href="#demo">Readings</a>
            <a href="#install">Install</a>
            <a href="#faq">Questions</a>
            <a href="/privacy#contact">Contact</a>
            <a href="/privacy">Privacy policy</a>
          </nav>
        </div>
      </footer>

      <div className="rh-mobile-bar">
        <a className="rh-btn rh-btn-main" href="#install">Download for Android</a>
      </div>
    </div>
  )
}
