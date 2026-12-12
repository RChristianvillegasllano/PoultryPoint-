import { t, languageOptions } from '../../data/language'
import type { AccountProfileInput } from '../../data/authApi'
import { CalendarDays, House, Languages, MapPin, Sprout, UserRound } from 'lucide-react'
import { currentLocalDate } from '../../data/accountProfile'
import './profileDetails.css'

const fields = {
  full_name: { label: 'Full name', autocomplete: 'name', placeholder: '', icon: UserRound },
  birthdate: { label: 'Birthday', autocomplete: 'bday', placeholder: 'YYYY-MM-DD', icon: CalendarDays },
  location: { label: 'Home address', autocomplete: 'section-home street-address', placeholder: 'Street, barangay, city or municipality', icon: MapPin },
  preferred_language: { label: 'Preferred language', autocomplete: 'off', placeholder: 'e.g. Filipino, English or Cebuano', icon: Languages },
  farm_name: { label: 'Farm name', autocomplete: 'organization', placeholder: '', icon: Sprout },
  farm_address: { label: 'Farm address', autocomplete: 'section-farm street-address', placeholder: 'Street, barangay, city or municipality', icon: MapPin },
  house_count: { label: 'Number of houses / cages', autocomplete: 'off', placeholder: '0', icon: House },
}

function LanguageSelect({ id, value, disabled, onChange }: {
  id: string, value: string, disabled?: boolean, onChange: (value: string) => void
}) {
  return (
    <select id={id} disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{t('Select a language')}</option>
      {value && !languageOptions.some((option) => option.name === value) &&
        <option value={value}>{value} ({t('English interface')})</option>}
      {languageOptions.map(({ name, label, code }) =>
        <option key={name} value={name} lang={code}>{label}</option>)}
    </select>
  )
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
  const optional = name !== 'full_name'
  const count = name === 'house_count'
  const date = name === 'birthdate'

  return (
    <div className="profile-field">
      <label htmlFor={id}>{t(label ?? config.label)} {optional && <small>{t("(optional)")}</small>}</label>
      <div className="profile-input brand-input">
        {!date && <Icon aria-hidden="true" />}
        {name === 'preferred_language' ? <LanguageSelect id={id} value={details[name]} disabled={disabled}
          onChange={(value) => onChange(name, value)} /> : <input id={id} type={date ? 'date' : 'text'} max={date ? currentLocalDate() : undefined} inputMode={count ? 'numeric' : undefined} autoComplete={config.autocomplete}
        maxLength={date || count ? 10 : name === 'farm_address' ? 250 : 150}
        placeholder={config.placeholder && config.placeholder !== label ? t(config.placeholder) : undefined}
        required={!optional} disabled={disabled}
        value={details[name]} aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-error' : undefined}
          onChange={(event) => onChange(name, event.target.value)} />}
      </div>
      {error && <span className="profile-field-error" id={id + '-error'}>{t(error)}</span>}
    </div>
  )
}

export default function ProfileFields({ names, ...props }: ProfileFieldProps & { names: (keyof AccountProfileInput)[] }) {
  return (
    <div className="profile-fields">
      {names.map((name) => <ProfileField key={name} name={name} {...props} />)}
    </div>
  )
}
