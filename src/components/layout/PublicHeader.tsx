import { Moon, Sun } from 'lucide-react'
import { Link } from 'react-router'
import { useTheme } from '../../context/useTheme'
import { PoultryLogoIcon, PoultryWordmark } from '../common/PoultryLogo'

type PublicHeaderProps =
  | { page: 'home'; hasDownload: boolean }
  | { page: 'policy' }

export default function PublicHeader(props: PublicHeaderProps) {
  const { isDarkMode, toggleTheme } = useTheme()
  const themeAction = isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'
  const ThemeIcon = isDarkMode ? Sun : Moon
  const brand = <><PoultryLogoIcon size={32} /><PoultryWordmark /></>

  return (
    <header className="lp-header">
      <a className="lp-skip" href="#top">Skip to content</a>
      <div className="lp-wrap">
        <div className="lp-navbar">
          {props.page === 'home' ? (
            <a className="lp-brand" href="#top" aria-label="PoultryPoint home">{brand}</a>
          ) : (
            <Link className="lp-brand" to="/" aria-label="PoultryPoint home">{brand}</Link>
          )}
          <nav className="lp-links" aria-label="Page navigation">
            {props.page === 'home' ? (
              <>
                <a href="#features">Demo</a>
                {props.hasDownload && <a href="#install">Install</a>}
              </>
            ) : <Link to="/">Back home</Link>}
          </nav>
          <button className="lp-icon-btn" type="button" onClick={toggleTheme} aria-label={themeAction} title={themeAction}>
            <ThemeIcon aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
