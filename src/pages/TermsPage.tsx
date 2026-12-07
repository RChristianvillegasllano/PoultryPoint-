import { Link } from 'react-router'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
import { TermsContent } from './TermsContent'
import './landing.css'

export default function TermsPage() {
  return (
    <div className="lp-page">
      <header className="lp-header">
        <div className="lp-wrap">
          <div className="lp-navbar">
            <Link className="lp-brand" to="/">
              <PoultryLogoIcon size={34} />
              <PoultryWordmark />
            </Link>
            <div className="lp-nav-actions">
              <Link className="lp-btn lp-btn-ghost" to="/">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="lp-wrap" style={{ paddingBlock: '3rem 5rem', maxWidth: '48rem', position: 'relative', zIndex: 1 }}>
        <div className="lp-eyebrow" style={{ marginBottom: '0.75rem' }}>Legal</div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', marginBottom: '0.75rem' }}>Terms of Use</h1>
        <TermsContent />
      </main>
    </div>
  )
}
