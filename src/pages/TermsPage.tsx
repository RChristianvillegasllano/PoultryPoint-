import { Link } from 'react-router'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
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

export function TermsContent() {
  return (
    <>
      <p style={{ color: 'var(--mut-lp)', marginBottom: '2.5rem' }}>
        Last updated: December 2026 · PoultryPoint
      </p>

      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', lineHeight: 1.7 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>1. Acceptance of Terms</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>
            By downloading, installing, or using the PoultryPoint web dashboard or Android mobile application, you agree to be bound by these Terms of Use. If you do not agree, please discontinue use of the service.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>2. Purpose of the Service</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>
            PoultryPoint provides microclimate, acoustic, and behavioral monitoring tools designed to assist poultry growers in observing flock conditions. Thresholds, alerts, and visual indicators are decision-support aids and do not replace on-site veterinary or farm management judgment.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>3. Account &amp; Device Responsibility</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>
            You are responsible for maintaining the confidentiality of your account credentials and ensuring that sensors, gateways, and mobile devices connected to your farm are properly maintained and secured.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>4. Acceptable Use</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>
            You agree not to misuse the platform, attempt unauthorized access to other farms&apos; telemetry, or interfere with the normal operation of the application or its supporting services.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>5. Limitation of Liability</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>
            PoultryPoint is provided &ldquo;as is&rdquo; without warranties of any kind. To the fullest extent permitted by law, the developers and contributors are not liable for any flock loss, equipment failure, or indirect damages resulting from the use or inability to use the application.
          </p>
        </div>
      </section>
    </>
  )
}
