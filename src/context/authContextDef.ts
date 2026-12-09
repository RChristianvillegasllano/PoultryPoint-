import { createContext } from 'react'
import type { Account, AccountContact, AccountProfileInput, AuthSession, HardwareReading } from '../data/authApi'
import type { DeviceSessionInfo, RestoredDeviceSession } from '../data/deviceSession'

interface AuthContextValue {
  account: Account | null
  restoring: boolean
  offline: boolean
  register: (contact: AccountContact, profile: AccountProfileInput, password: string) => Promise<Account>
  signIn: (contact: AccountContact, password: string, remember: boolean, deviceInfo: DeviceSessionInfo | null) => Promise<AuthSession>
  signInWithFingerprint: () => Promise<RestoredDeviceSession | null>
  startSession: (session: AuthSession, offline?: boolean) => void
  saveProfile: (profile: AccountProfileInput) => Promise<void>
  setFingerprintSignIn: (enabled: boolean) => Promise<void>
  checkHardwareReading: () => Promise<HardwareReading | null>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
