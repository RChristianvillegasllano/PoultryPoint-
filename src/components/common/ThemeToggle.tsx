import { useState } from 'react'
import { useTheme } from '../../context/useTheme'

interface ThemeToggleProps {
  className?: string
  title?: string
}

export default function ThemeToggle({ className = '', title }: ThemeToggleProps) {
  const { isDarkMode, toggleTheme } = useTheme()
  const [isBursting, setIsBursting] = useState(false)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsBursting(true)
    toggleTheme(e)
    window.setTimeout(() => setIsBursting(false), 550)
  }

  const tooltipText = title || (isDarkMode ? 'Switch to light mode' : 'Switch to dark mode')

  return (
    <button
      type="button"
      className={`theme-toggle-btn ${isDarkMode ? 'dark' : 'light'} ${
        isBursting ? 'burst' : ''
      } ${className}`}
      onClick={handleClick}
      aria-label={tooltipText}
      title={tooltipText}
    >
      {/* Sun Layer */}
      <span className="icon-layer sun-layer" aria-hidden="true">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4.5" fill="currentColor" fillOpacity="0.25" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      </span>

      {/* Moon Layer */}
      <span className="icon-layer moon-layer" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
            fill="currentColor"
            fillOpacity="0.2"
          />
          {/* Subtle star sparkles */}
          <circle cx="19.5" cy="5.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="2.5" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      </span>

      {/* Sparkle Burst Particles */}
      <span className="burst-ring" aria-hidden="true">
        <span className="particle p1" />
        <span className="particle p2" />
        <span className="particle p3" />
        <span className="particle p4" />
      </span>
    </button>
  )
}
