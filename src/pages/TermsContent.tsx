import { t } from '../data/language'
export function TermsContent() {
  return (
    <>
      <p style={{ color: 'var(--mut-lp)', marginBottom: '2.5rem' }}>{t("Last updated: December 2026 · PoultryPoint")}</p>

      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', lineHeight: 1.7 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{t("1. Acceptance of Terms")}</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>{t("By downloading, installing, or using the PoultryPoint web dashboard or Android mobile application, you agree to be bound by these Terms of Use. If you do not agree, please discontinue use of the service.")}</p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{t("2. Purpose of the Service")}</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>{t("PoultryPoint provides microclimate, acoustic, and behavioral monitoring tools designed to assist poultry growers in observing flock conditions. Thresholds, alerts, and visual indicators are decision-support aids and do not replace on-site veterinary or farm management judgment.")}</p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{t("3. Account & Device Responsibility")}</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>{t("You are responsible for maintaining the confidentiality of your account credentials and ensuring that sensors, gateways, and mobile devices connected to your farm are properly maintained and secured.")}</p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{t("4. Acceptable Use")}</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>{t("You agree not to misuse the platform, attempt unauthorized access to other farms' telemetry, or interfere with the normal operation of the application or its supporting services.")}</p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{t("5. Limitation of Liability")}</h2>
          <p style={{ color: 'var(--mut-lp)', margin: 0 }}>{t("PoultryPoint is provided “as is” without warranties of any kind. To the fullest extent permitted by law, the developers and contributors are not liable for any flock loss, equipment failure, or indirect damages resulting from the use or inability to use the application.")}</p>
        </div>
      </section>
    </>
  )
}
