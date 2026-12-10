import { useEffect } from 'react'
import PublicHeader from '../components/layout/PublicHeader'
import './landing.css'
import { PrivacyPolicyContent } from './PrivacyContent'

export default function PrivacyPolicy() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Privacy Policy | PoultryPoint'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="lp-page">
      <PublicHeader page="policy" />
      <main className="lp-wrap lp-policy" id="top" tabIndex={-1}>
        <h1 className="lp-policy-title">Privacy Policy</h1>
        <PrivacyPolicyContent />
      </main>
    </div>
  )
}
