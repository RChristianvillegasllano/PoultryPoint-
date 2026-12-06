import { Capacitor, CapacitorHttp } from '@capacitor/core'

export type AccountContact = { email: string } | { phone_number: string }

export interface Account {
  id: number
  full_name: string
  email: string | null
  phone_number: string | null
  birthdate: string | null
  location: string | null
  farm_name: string | null
  created_at: string
}

export interface AccountProfileInput {
  full_name: string
  birthdate: string
  location: string
  farm_name: string
}

export interface AuthSession {
  token: string
  expires_at: string
  user: Account
}

export class AuthApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(
  path: string,
  { body, token, method = 'POST', timeout = 12000 }:
    { body?: object; token?: string; method?: 'GET' | 'POST' | 'PUT'; timeout?: number },
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = 'Bearer ' + token

  let status: number
  let data: unknown
  try {
    if (Capacitor.isNativePlatform()) {
      const api = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
      const response = await CapacitorHttp.request({
        url: api + path,
        method,
        headers,
        data: body,
        connectTimeout: Math.min(10000, timeout),
        readTimeout: timeout,
      })
      status = response.status
      data = response.data
    } else {
      const response = await fetch(path, {
        method,
        headers,
        body: body && JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(timeout),
      })
      status = response.status
      data = status === 204 ? null : await response.json().catch(() => null)
    }
  } catch {
    throw new AuthApiError(0, 'Could not reach PoultryPoint. Check your connection and try again.')
  }

  if (status < 200 || status >= 300 || (status !== 204 && (!data || typeof data !== 'object'))) {
    const detail = data && typeof data === 'object' && 'detail' in data ? data.detail : undefined
    const message = status === 422
      ? 'Check your account details and try again.'
      : typeof detail === 'string' ? detail : 'Account access is unavailable. Try again shortly.'
    throw new AuthApiError(status, message)
  }
  return data as T
}

export function registerAccount(contact: AccountContact, profile: AccountProfileInput, password: string) {
  return request<Account>('/api/auth/register', {
    body: { ...contact, ...profile, password },
  })
}

export function loginAccount(contact: AccountContact, password: string) {
  return request<AuthSession>('/api/auth/login', { body: { ...contact, password } })
}

export function checkAccount(token: string, timeout?: number) {
  return request<Account>('/api/auth/me', { method: 'GET', token, timeout })
}

export function accountServiceUnavailable(error: unknown) {
  return error instanceof AuthApiError && (error.status === 0 || error.status >= 500)
}

export function updateAccount(token: string, profile: AccountProfileInput) {
  return request<Account>('/api/auth/me', { method: 'PUT', token, body: profile })
}

export function logoutAccount(token: string) {
  return request<null>('/api/auth/logout', { token })
}
