import { ApiError as AuthApiError, apiRequest as request } from './apiClient'

export { ApiError as AuthApiError } from './apiClient'

export type AccountContact = { email: string } | { phone_number: string }

export interface Account {
  id: number
  full_name: string
  email: string | null
  phone_number: string | null
  birthdate: string | null
  location: string | null
  farm_name: string | null
  farm_address?: string | null
  house_count?: number | null
  cage_count?: number | null
  preferred_language?: string | null
  role?: 'user' | 'admin'
  created_at: string
}

export interface HardwareReading {
  recorded_at: string
  temperature: number | null
  humidity: number | null
  sound: number | null
  movement: number | null
}

export interface AccountProfileInput {
  full_name: string
  birthdate: string
  location: string
  farm_name: string
  farm_address: string
  house_count: string
  preferred_language: string
}

export interface AuthSession {
  // This stays stable while the app renews its access token.
  token: string
  expires_at: string
  user: Account
}

interface AccessCredentials {
  access_token: string
  expires_at: string
}

interface LoginResponse extends AccessCredentials {
  refresh_token: string
  refresh_expires_at: string
  user: Account
}

const refreshPrefix = 'pp_rt_'
const accessByRefresh = new Map<string, AccessCredentials>()
const pendingRefresh = new Map<string, Promise<AccessCredentials>>()
const pendingHardwareReads = new Map<string, Promise<{ reading: HardwareReading | null }>>()

function profilePayload(profile: AccountProfileInput) {
  return {
    ...profile,
    birthdate: profile.birthdate || null,
    location: profile.location.trim() || null,
    house_count: profile.house_count ? Number(profile.house_count) : null,
    ...(profile.house_count ? {} : { cage_count: null }),
  }
}

export function registerAccount(contact: AccountContact, profile: AccountProfileInput, password: string) {
  return request<Account>('/api/auth/register', {
    body: { ...contact, ...profilePayload(profile), password },
  })
}

export async function loginAccount(contact: AccountContact, password: string): Promise<AuthSession> {
  const login = await request<LoginResponse | AuthSession>('/api/auth/login', { body: { ...contact, password } })
  if ('token' in login) return login
  accessByRefresh.set(login.refresh_token, { access_token: login.access_token, expires_at: login.expires_at })
  return { token: login.refresh_token, expires_at: login.refresh_expires_at, user: login.user }
}

function accessFor(refresh: string, timeout?: number): Promise<AccessCredentials> {
  const saved = accessByRefresh.get(refresh)
  if (saved && Date.parse(saved.expires_at) > Date.now() + 30000) return Promise.resolve(saved)
  const existing = pendingRefresh.get(refresh)
  if (existing) return existing

  const pending = request<AccessCredentials>('/api/auth/refresh', { body: { refresh_token: refresh }, timeout })
    .then((fresh) => {
      if (pendingRefresh.get(refresh) === pending) accessByRefresh.set(refresh, fresh)
      return fresh
    })
    .finally(() => {
      if (pendingRefresh.get(refresh) === pending) pendingRefresh.delete(refresh)
    })
  pendingRefresh.set(refresh, pending)
  return pending
}

async function withAccess<T>(credential: string, action: (accessToken: string) => Promise<T>, timeout?: number) {
  if (!credential.startsWith(refreshPrefix)) return action(credential)
  const access = await accessFor(credential, timeout)
  try {
    return await action(access.access_token)
  } catch (error) {
    if (!(error instanceof AuthApiError) || error.status !== 401) throw error
    if (accessByRefresh.get(credential) === access) accessByRefresh.delete(credential)
    return action((await accessFor(credential, timeout)).access_token)
  }
}

export function checkAccount(credential: string, timeout?: number) {
  return withAccess(credential, (token) => request<Account>('/api/auth/me', { method: 'GET', token, timeout }), timeout)
}

export function fetchHardwareReading(credential: string) {
  const existing = pendingHardwareReads.get(credential)
  if (existing) return existing
  const pending = withAccess(credential, (token) => request<{ reading: HardwareReading | null }>('/api/hardware/latest', { method: 'GET', token }))
    .finally(() => pendingHardwareReads.delete(credential))
  pendingHardwareReads.set(credential, pending)
  return pending
}

export function accountServiceUnavailable(error: unknown) {
  return error instanceof AuthApiError && (error.status === 0 || error.status >= 500)
}

export function updateAccount(credential: string, profile: AccountProfileInput) {
  return withAccess(credential, (token) => request<Account>('/api/auth/me', { method: 'PUT', token, body: profilePayload(profile) }))
}

export function forgetAccountAccess(credential: string) {
  accessByRefresh.delete(credential)
  pendingRefresh.delete(credential)
}

export function logoutAccount(credential: string, timeout?: number) {
  forgetAccountAccess(credential)
  const options = credential.startsWith(refreshPrefix)
    ? { body: { refresh_token: credential } }
    : { token: credential }
  return request<null>('/api/auth/logout', { ...options, timeout })
}
