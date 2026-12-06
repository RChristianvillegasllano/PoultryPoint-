import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Account, AccountProfileInput } from '../../data/authApi'
import { profileFieldErrors } from '../../data/accountProfile'
import { ProfileField } from './ProfileFields'

const prefix = 'edit-profile'
const birthdateId = `${prefix}-birthdate`
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function profileDetails(account: Account): AccountProfileInput {
  return {
    full_name: account.full_name,
    birthdate: account.birthdate ?? '',
    location: account.location ?? '',
    farm_name: account.farm_name ?? '',
  }
}

export default function ProfileEditDialog({
  account, onSave, onClose,
}: {
  account: Account
  onSave: (details: AccountProfileInput) => Promise<void>
  onClose: (saved: boolean) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const errorFocus = useRef('')
  const saving = useRef(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [requestError, setRequestError] = useState('')
  const [savedDetails] = useState(() => profileDetails(account))
  const [details, setDetails] = useState(savedDetails)
  const [savedYear = '', savedMonth = '', savedDay = ''] = savedDetails.birthdate.split('-')
  const [birth, setBirth] = useState({ month: savedMonth, day: savedDay, year: savedYear })
  const birthdate = birth.month && birth.day && birth.year.length === 4
    ? `${birth.year}-${birth.month}-${birth.day.padStart(2, '0')}` : ''
  const nextDetails = { ...details, birthdate }
  const changedFields = (Object.keys(nextDetails) as (keyof AccountProfileInput)[])
    .filter((key) => nextDetails[key].trim() !== savedDetails[key].trim())
  const incompleteBirthdate = !birthdate && Boolean(birth.month || birth.day || birth.year)
  const changed = changedFields.length > 0 || incompleteBirthdate
  const birthdateError = errors[birthdateId]

  useLayoutEffect(() => {
    const panel = dialog.current
    if (!panel) return
    if (!panel.open) panel.showModal()
    heading.current?.focus({ preventScroll: true })

    const viewport = window.visualViewport
    if (!viewport) return
    const fitPanel = () => {
      const top = Math.max(0, viewport.offsetTop)
      const bottom = Math.max(0, window.innerHeight - viewport.height - top)
      panel.style.setProperty('--profile-viewport-top', top + 'px')
      panel.style.setProperty('--profile-viewport-bottom', bottom + 'px')
      panel.style.setProperty('--profile-viewport-height', viewport.height + 'px')
    }
    const resizePanel = () => {
      fitPanel()
      const field = document.activeElement
      if (field instanceof HTMLElement && panel.contains(field)) {
        field.closest('.profile-field, .profile-date-part')?.scrollIntoView({ block: 'nearest' })
      }
    }
    fitPanel()
    viewport.addEventListener('resize', resizePanel)
    viewport.addEventListener('scroll', fitPanel)
    return () => {
      viewport.removeEventListener('resize', resizePanel)
      viewport.removeEventListener('scroll', fitPanel)
    }
  }, [])

  useLayoutEffect(() => {
    if (!errorFocus.current) return
    dialog.current?.querySelector<HTMLElement>('#' + errorFocus.current)?.focus()
    errorFocus.current = ''
  }, [errors])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current || !changed) return
    // Preserve values refreshed by the server while the form was open.
    const updated = profileDetails(account)
    for (const field of changedFields) updated[field] = nextDetails[field].trim()
    const nextErrors = profileFieldErrors(prefix, updated)
    if (incompleteBirthdate) nextErrors[birthdateId] = 'Choose a month, then enter the day and four-digit year.'
    const firstError = Object.keys(nextErrors)[0]
    if (firstError === birthdateId) {
      const part = !birth.month ? 'month' : !birth.day ? 'day' : birth.year.length !== 4 ? 'year' : 'day'
      errorFocus.current = `${birthdateId}-${part}`
    } else errorFocus.current = firstError ?? ''
    setErrors(nextErrors)
    if (firstError) return

    saving.current = true
    setBusy(true)
    setRequestError('')
    try {
      await onSave(updated)
      dialog.current?.close('saved')
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Could not save your profile. Try again.')
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  function clearError(name: keyof AccountProfileInput) {
    setErrors((previous) => ({ ...previous, [prefix + '-' + name]: '' }))
    setRequestError('')
  }

  function updateField(name: keyof AccountProfileInput, value: string) {
    setDetails((previous) => ({ ...previous, [name]: value }))
    clearError(name)
  }

  function updateBirth(part: keyof typeof birth, value: string) {
    setBirth((previous) => ({ ...previous, [part]: part === 'month' ? value : value.replace(/\D/g, '') }))
    clearError('birthdate')
  }

  const fieldProps = { prefix, details, errors, disabled: busy, onChange: updateField }
  const birthdateInput = {
    disabled: busy,
    required: true,
    'aria-invalid': birthdateError ? true : undefined,
    'aria-describedby': birthdateError ? `${birthdateId}-error` : undefined,
  }

  return (
    <dialog ref={dialog} className="profile-dialog" aria-labelledby="edit-profile-title"
      onCancel={(event) => { if (saving.current) event.preventDefault() }}
      onClose={() => onClose(dialog.current?.returnValue === 'saved')}>
      <header className="profile-dialog-header">
        <h2 id="edit-profile-title" ref={heading} tabIndex={-1} autoFocus>Edit profile</h2>
      </header>
      <form className="profile-dialog-form" onSubmit={submit} noValidate>
        <div className="profile-dialog-body">
          <section className="profile-edit-section" aria-labelledby="edit-personal-title">
            <h3 id="edit-personal-title">Personal details</h3>
            <ProfileField name="full_name" {...fieldProps} />
            <fieldset className="profile-field profile-birthdate">
              <legend>Birthdate</legend>
              <div className="profile-date-parts">
                <div className="profile-date-part">
                  <label htmlFor={`${birthdateId}-month`}>Month</label>
                  <select id={`${birthdateId}-month`} autoComplete="bday-month" value={birth.month} {...birthdateInput}
                    onChange={(event) => updateBirth('month', event.target.value)}>
                    <option value="">Choose month</option>
                    {monthNames.map((month, index) => (
                      <option key={month} value={String(index + 1).padStart(2, '0')}>{month}</option>
                    ))}
                  </select>
                </div>
                <div className="profile-date-part">
                  <label htmlFor={`${birthdateId}-day`}>Day</label>
                  <input id={`${birthdateId}-day`} inputMode="numeric" autoComplete="bday-day" maxLength={2}
                    value={birth.day} {...birthdateInput}
                    onChange={(event) => updateBirth('day', event.target.value)} />
                </div>
                <div className="profile-date-part">
                  <label htmlFor={`${birthdateId}-year`}>Year</label>
                  <input id={`${birthdateId}-year`} inputMode="numeric" autoComplete="bday-year" maxLength={4}
                    placeholder="e.g. 1955" value={birth.year} {...birthdateInput}
                    onChange={(event) => updateBirth('year', event.target.value)} />
                </div>
              </div>
              {birthdateError && <p className="profile-field-error" id={`${birthdateId}-error`}>{birthdateError}</p>}
            </fieldset>
            <ProfileField name="location" label="City or municipality" {...fieldProps} />
          </section>
          <section className="profile-edit-section" aria-labelledby="edit-farm-title">
            <h3 id="edit-farm-title">Farm details</h3>
            <ProfileField name="farm_name" {...fieldProps} />
          </section>
        </div>
        <div className="profile-dialog-footer">
          {requestError && <p className="profile-field-error profile-save-error" role="alert">{requestError}</p>}
          <div className="profile-dialog-actions">
            <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="submit" disabled={busy || !changed}>{busy ? 'Saving…' : 'Save changes'}</button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
