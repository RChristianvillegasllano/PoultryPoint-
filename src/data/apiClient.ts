import { Capacitor, CapacitorHttp } from '@capacitor/core'

const nativeApiBase = (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function apiRequest<T>(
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
      const response = await CapacitorHttp.request({
        url: nativeApiBase + path,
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
    throw new ApiError(0, 'Could not reach PoultryPoint. Check your connection and try again.')
  }

  if (status < 200 || status >= 300 || (status !== 204 && (!data || typeof data !== 'object'))) {
    const detail = data && typeof data === 'object' && 'detail' in data ? data.detail : undefined
    const message = status === 422
      ? 'Check the submitted details and try again.'
      : typeof detail === 'string' ? detail : 'PoultryPoint is unavailable. Try again shortly.'
    throw new ApiError(status, message)
  }
  return data as T
}
