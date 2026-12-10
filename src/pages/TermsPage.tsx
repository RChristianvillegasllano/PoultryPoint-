import PublicHeader from '../components/layout/PublicHeader'
import { TermsContent } from './TermsContent'
import './landing.css'
import './privacy.css'

export default function TermsPage() {
  return (
    <div className="lp-page">
      <PublicHeader page="policy" />

      <main className="lp-wrap lp-policy" id="top" tabIndex={-1}>
        <h1 className="lp-policy-title">Terms of Use</h1>
        <TermsContent />
      </main>
    </div>
  )
}
