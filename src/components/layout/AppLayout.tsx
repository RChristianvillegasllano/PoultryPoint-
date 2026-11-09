import { NavLink, Outlet } from 'react-router'
import ThemeToggle from '../common/ThemeToggle'

export default function AppLayout() {
  return (
    <div className="app-container">
      <nav className="side" aria-label="Main">
        <div className="logo" aria-hidden="true" title="PoultryPoint">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4A3300"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3c-4 0-7 5.5-7 10a7 7 0 0 0 14 0c0-4.5-3-10-7-10z" />
          </svg>
        </div>

        {/* Overview (Home) */}
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav ${isActive ? 'active' : ''}`}
          aria-label="Overview"
        >
          <svg viewBox="0 0 24 24">
            <rect x="3" y="3" width="7" height="9" rx="2" />
            <rect x="14" y="3" width="7" height="5" rx="2" />
            <rect x="14" y="12" width="7" height="9" rx="2" />
            <rect x="3" y="16" width="7" height="5" rx="2" />
          </svg>
          <span className="tip">Overview</span>
        </NavLink>

        {/* Live Monitoring */}
        <NavLink
          to="/monitoring"
          className={({ isActive }) => `nav ${isActive ? 'active' : ''}`}
          aria-label="Live Monitoring"
        >
          <svg viewBox="0 0 24 24">
            <path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4" />
          </svg>
          <span className="tip">Live Monitoring</span>
        </NavLink>

        {/* Alerts */}
        <NavLink
          to="/alerts"
          className={({ isActive }) => `nav ${isActive ? 'active' : ''}`}
          aria-label="Alerts"
        >
          <svg viewBox="0 0 24 24">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a2 2 0 0 0 3.4 0" />
          </svg>
          <span className="tip">Alerts</span>
        </NavLink>

        {/* Account / Profile */}
        <NavLink
          to="/profile"
          className={({ isActive }) => `nav ${isActive ? 'active' : ''}`}
          aria-label="Account"
        >
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
          </svg>
          <span className="tip">Account</span>
        </NavLink>

        <div className="side-footer">
          <ThemeToggle />
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
