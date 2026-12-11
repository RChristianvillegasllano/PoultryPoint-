import type { AccountProfileInput } from './authApi'

export function nationalNumber(value: string) {
  const compact = value.replace(/[\s().-]/g, '')
  return /^(?:\+?63|0)?(9\d{9})$/.exec(compact)?.[1]
}

export function displayPhoneNumber(value: string) {
  const digits = nationalNumber(value)
  return digits ? `+63 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : value
}

export function currentLocalDate() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return date.getFullYear() + '-' + month + '-' + day
}

export function profileFieldErrors(prefix: string, details: AccountProfileInput, includeName = true) {
  const errors: Record<string, string> = {}
  if (includeName && !details.full_name.trim()) errors[prefix + '-full_name'] = 'Enter your full name.'
  if (!details.birthdate) errors[prefix + '-birthdate'] = 'Enter your birthdate.'
  else {
    const date = new Date(details.birthdate + 'T00:00:00Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(details.birthdate) || details.birthdate.startsWith('0000-') ||
      Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== details.birthdate) {
      errors[prefix + '-birthdate'] = 'Enter a valid birthdate. Check the month, day and year.'
    } else if (details.birthdate > currentLocalDate()) {
      errors[prefix + '-birthdate'] = 'Birthdate must be today or earlier.'
    }
  }
  if (!details.location.trim()) errors[prefix + '-location'] = 'Enter your home address.'
  for (const field of ['house_count', 'cage_count'] as const) {
    const value = details[field]
    if (value && (!/^\d+$/.test(value) || Number(value) > 2147483647)) {
      errors[prefix + '-' + field] = 'Enter a whole number from 0 to 2,147,483,647.'
    }
  }
  return errors
}
