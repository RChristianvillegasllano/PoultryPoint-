import { useEffect } from 'react'
import { Link } from 'react-router'
import { useTheme } from '../context/useTheme'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
import './landing.css'
import { PrivacyPolicyContent } from './PrivacyContent'

export default function PrivacyPolicy() {
  const { isDarkMode, toggleTheme } = useTheme()

  useEffect(() => {
    const previous = document.title
    document.title = 'Privacy Policy · PoultryPoint'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="lp-page">
      <header className="lp-header">
        <div className="lp-wrap">
          <div className="lp-navbar">
            <Link className="lp-brand" to="/" aria-label="PoultryPoint home">
              <PoultryLogoIcon size={34} />
              <PoultryWordmark themeMode={isDarkMode ? 'dark' : 'light'} />
            </Link>
            <div className="lp-nav-actions">
              <Link className="lp-btn lp-btn-secondary lp-btn-sm" to="/">
                Back home
              </Link>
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
      <main className="lp-wrap lp-policy">
        <p className="lp-eyebrow">PoultryPoint</p>
        <h1 className="lp-policy-title">Privacy Policy</h1>
        <PrivacyPolicyContent />
      </main>
    </div>
  )
}
