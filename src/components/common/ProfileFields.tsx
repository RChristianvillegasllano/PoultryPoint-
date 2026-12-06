import type { AccountProfileInput } from '../../data/authApi'
import { currentLocalDate } from '../../data/accountProfile'
import './profileDetails.css'

const fields = [
  { name: 'full_name', label: 'Full name', autocomplete: 'name', placeholder: '' },
  { name: 'birthdate', label: 'Birthdate', autocomplete: 'bday', placeholder: '' },
  { name: 'location', label: 'Location', autocomplete: 'address-level2', placeholder: 'City or municipality' },
  { name: 'farm_name', label: 'Farm name', autocomplete: 'organization', placeholder: 'Farm name' },
] as const

export default function ProfileFields({
  prefix, details, errors, onChange, includeName = true, disabled = false,
}: {
  prefix: string
  details: AccountProfileInput
  errors: Record<string, string>
  onChange: (name: keyof AccountProfileInput, value: string) => void
  includeName?: boolean
  disabled?: boolean
}) {
  return (
    <div className="profile-fields">
      {fields.filter(({ name }) => includeName || name !== 'full_name').map(({ name, label, autocomplete, placeholder }) => {
        const id = prefix + '-' + name
        const error = errors[id]
        const optional = name === 'farm_name'
        const date = name === 'birthdate'
        return (
          <div className="profile-field" key={name}>
            <label htmlFor={id}>{label} {optional && <small>(optional)</small>}</label>
            <input
              id={id}
              type={date ? 'date' : 'text'}
              autoComplete={autocomplete}
              max={date ? currentLocalDate() : undefined}
              maxLength={date ? undefined : 150}
              placeholder={placeholder || undefined}
              required={!optional}
              disabled={disabled}
              value={details[name]}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? id + '-error' : undefined}
              onChange={(event) => onChange(name, event.target.value)}
            />
            {error && <span className="profile-field-error" id={id + '-error'}>{error}</span>}
          </div>
        )
      })}
    </div>
  )
}
