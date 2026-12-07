import { AuthProvider } from './context/AuthProvider'
import MobileAppView from './pages/MobileAppView'
import './pages/mobileBrand.css'

export default function AndroidApp() {
  return (
    <AuthProvider>
      <MobileAppView />
    </AuthProvider>
  )
}
