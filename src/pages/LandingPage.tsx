import { ArrowDown, Download } from 'lucide-react'
import { Link } from 'react-router'
import { useState } from 'react'
import PublicHeader from '../components/layout/PublicHeader'
import { useTheme } from '../context/useTheme'
import LandingDemo from './LandingDemo'
import './landing.css'

const apkDownloadUrl = import.meta.env.VITE_APK_DOWNLOAD_URL ?? import.meta.env.LOCAL_APK_DOWNLOAD_URL
const isLocalDownload = Boolean(apkDownloadUrl && apkDownloadUrl === import.meta.env.LOCAL_APK_DOWNLOAD_URL)

export default function LandingPage() {
  const { isDarkMode } = useTheme()
  const [phoneTilt, setPhoneTilt] = useState({ rx: 4, ry: -10 })

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setPhoneTilt({
      ry: px * 18 - 6,
      rx: 4 - py * 14,
    })
  }

  return (
    <div className="lp-page">
      <PublicHeader page="home" hasDownload={Boolean(apkDownloadUrl)} />

      <main id="top" tabIndex={-1}>
        <div className="lp-wrap lp-hero">
          <div className="lp-hero-text">
            <h1 className="lp-title">
              How’s your <span className="lp-title-accent">flock today?</span>
            </h1>
            <p className="lp-desc">
              Check each house from your Android phone. See how warm it is, where birds are gathering, and whether their sound has changed.
            </p>
            <div className="lp-cta-group">
              {apkDownloadUrl && (
                <a
                  className="lp-btn lp-btn-primary"
                  href={isLocalDownload ? '#install' : apkDownloadUrl}
                  download={isLocalDownload ? undefined : 'PoultryPoint.apk'}
                >
                  <Download aria-hidden="true" />
                  {isLocalDownload ? 'Get the Android app' : 'Download for Android'}
                </a>
              )}
              <a className={`lp-btn ${apkDownloadUrl ? 'lp-btn-secondary' : 'lp-btn-primary'}`} href="#features">
                <ArrowDown aria-hidden="true" />
                Try the demo
              </a>
            </div>
            {apkDownloadUrl && (
              <p className="lp-compatibility">
                {isLocalDownload ? 'Local test build for Android 7.0 and later.' : 'Requires Android 7.0 or later.'}
              </p>
            )}
          </div>

          {/* Interactive 3D Phone Mockup */}
          <div
            className="lp-stage"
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
                <b>28.5°C</b>
                <span>Comfortable</span>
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
                  alt="PoultryPoint dashboard with sample house readings"
                  className="lp-phone-clean-screenshot"
                  loading="eager"
                />
              </div>
            </div>

            {/* Floating Card 2 */}
            <div className="lp-float-card lp-f2">
              <span className="lp-fc-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <div>
                <b>No alerts</b>
                <span>Flock is calm</span>
              </div>
            </div>
          </div>
        </div>

        <LandingDemo />

        {apkDownloadUrl && (
          <section className="lp-section lp-wrap lp-install" id="install" aria-labelledby="install-title">
            <div>
              <h2 className="lp-section-title" id="install-title">Install PoultryPoint</h2>
              <ol className="lp-install-steps">
                <li>
                  <h3>Open the APK on your phone</h3>
                  <p>Download it on Android, or transfer the file from your computer.</p>
                </li>
                <li>
                  <h3>Allow installation if prompted</h3>
                  <p>If Android asks, choose <strong>Allow from this source</strong>, then return to the APK.</p>
                </li>
                <li>
                  <h3>Install and open PoultryPoint</h3>
                  <p>Tap <strong>Install</strong>, then <strong>Open</strong> to sign in.</p>
                </li>
              </ol>
            </div>
            <div className="lp-download" id="get">
              <h3>{isLocalDownload ? 'Local test build' : 'PoultryPoint for Android'}</h3>
              <p>Android 7.0 or later</p>
              {isLocalDownload && (
                <p>Before signing in, start the backend on your PC and forward port 8000 through Android debugging.</p>
              )}
              <a className="lp-btn lp-btn-primary" href={apkDownloadUrl} download="PoultryPoint.apk">
                <Download aria-hidden="true" />
                Download Android APK
              </a>
            </div>
          </section>
        )}
      </main>

      <footer className="lp-wrap lp-footer">
        <span>PoultryPoint</span>
        <Link to="/privacy">Privacy policy</Link>
      </footer>
    </div>
  )
}
