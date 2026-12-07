import type { AccountProfileInput } from '../../data/authApi'
import { CalendarDays, MapPin, Sprout, UserRound } from 'lucide-react'
import { currentLocalDate } from '../../data/accountProfile'
import './profileDetails.css'

const fields = {
  full_name: { label: 'Full name', autocomplete: 'name', placeholder: '', icon: UserRound },
  birthdate: { label: 'Birthdate', autocomplete: 'bday', placeholder: '', icon: CalendarDays },
  location: { label: 'Location', autocomplete: 'address-level2', placeholder: 'City or municipality', icon: MapPin },
  farm_name: { label: 'Farm name', autocomplete: 'organization', placeholder: '', icon: Sprout },
}

type ProfileFieldProps = {
  prefix: string
  details: AccountProfileInput
  errors: Record<string, string>
  onChange: (name: keyof AccountProfileInput, value: string) => void
  disabled?: boolean
}

export function ProfileField({ name, prefix, details, errors, onChange, label, disabled }: ProfileFieldProps & {
  name: keyof AccountProfileInput
  label?: string
}) {
  const config = fields[name]
  const Icon = config.icon
  const id = prefix + '-' + name
  const error = errors[id]
  const optional = name === 'farm_name'
  const date = name === 'birthdate'

  return (
    <div className="profile-field">
      <label htmlFor={id}>{label ?? config.label} {optional && <small>(optional)</small>}</label>
      <div className="profile-input brand-input">
        <Icon aria-hidden="true" />
        <input id={id} type={date ? 'date' : 'text'} autoComplete={config.autocomplete}
        max={date ? currentLocalDate() : undefined} maxLength={date ? undefined : 150}
        placeholder={config.placeholder && config.placeholder !== label ? config.placeholder : undefined}
        required={!optional} disabled={disabled}
        value={details[name]} aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-error' : undefined}
          onChange={(event) => onChange(name, event.target.value)} />
      </div>
      {error && <span className="profile-field-error" id={id + '-error'}>{error}</span>}
    </div>
  )
}

export default function ProfileFields({ includeName = true, ...props }: ProfileFieldProps & { includeName?: boolean }) {
  return (
    <div className="profile-fields">
      {(Object.keys(fields) as (keyof AccountProfileInput)[]).filter((name) => includeName || name !== 'full_name')
        .map((name) => <ProfileField key={name} name={name} {...props} />)}
    </div>
  )
}
