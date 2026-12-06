import type { AccountProfileInput } from './authApi'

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
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(details.birthdate) || details.birthdate > currentLocalDate()) {
    errors[prefix + '-birthdate'] = 'Enter a birthdate that is today or earlier.'
  }
  if (!details.location.trim()) errors[prefix + '-location'] = 'Enter your city or municipality.'
  return errors
}
