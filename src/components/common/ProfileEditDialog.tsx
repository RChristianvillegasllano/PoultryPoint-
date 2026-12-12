import { t, prepareLanguage } from '../../data/language'
import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import type { Account, AccountProfileInput } from '../../data/authApi'
import { profileFieldErrors } from '../../data/accountProfile'
import { withMinimumDuration } from '../../data/loading'
import { ProfileField } from './ProfileFields'
import ProcessingSpinner from './ProcessingSpinner'

const prefix = 'edit-profile'
function profileDetails(account: Account): AccountProfileInput {
  return {
    full_name: account.full_name,
    birthdate: account.birthdate ?? '',
    location: account.location ?? '',
    farm_name: account.farm_name ?? '',
    farm_address: account.farm_address ?? '',
    house_count: (account.house_count ?? account.cage_count)?.toString() ?? '',
    preferred_language: account.preferred_language ?? '',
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
  const changedFields = (Object.keys(details) as (keyof AccountProfileInput)[])
    .filter((key) => details[key].trim() !== savedDetails[key].trim())
  const changed = changedFields.length > 0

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
    for (const field of changedFields) updated[field] = details[field].trim()
    const nextErrors = profileFieldErrors(prefix, updated)
    const firstError = Object.keys(nextErrors)[0]
    errorFocus.current = firstError ?? ''
    setErrors(nextErrors)
    if (firstError) return

    saving.current = true
    setBusy(true)
    setRequestError('')
    try {
      if (changedFields.includes('preferred_language')) {
        try { await prepareLanguage(updated.preferred_language) }
        catch { throw new Error('Connect to Wi-Fi to finish downloading the language.') }
      }
      await withMinimumDuration(() => onSave(updated))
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

  const fieldProps = { prefix, details, errors, disabled: busy, onChange: updateField }
  return (
    <dialog ref={dialog} className="profile-dialog brand-card" aria-labelledby="edit-profile-title"
      onCancel={(event) => { if (saving.current) event.preventDefault() }}
      onClose={() => onClose(dialog.current?.returnValue === 'saved')}>
      <header className="profile-dialog-header">
        <button type="button" className="profile-back brand-back" aria-label={t("Back to settings")} disabled={busy}
          onClick={() => dialog.current?.close()}><ArrowLeft aria-hidden="true" /></button>
        <h2 className="brand-page-title" id="edit-profile-title" ref={heading} tabIndex={-1} autoFocus>{t("Edit profile")}</h2>
      </header>
      <form className="profile-dialog-form" onSubmit={submit} noValidate>
        <div className="profile-dialog-body">
          <section className="profile-edit-section" aria-labelledby="edit-personal-title">
            <h3 id="edit-personal-title">{t("Personal details")}</h3>
            <ProfileField name="full_name" {...fieldProps} />
            <ProfileField name="birthdate" {...fieldProps} />
            <ProfileField name="location" {...fieldProps} />
            <ProfileField name="preferred_language" {...fieldProps} />
          </section>
          <section className="profile-edit-section" aria-labelledby="edit-farm-title">
            <h3 id="edit-farm-title">{t("Farm details")}</h3>
            <ProfileField name="farm_name" {...fieldProps} />
            <ProfileField name="farm_address" {...fieldProps} />
            <ProfileField name="house_count" {...fieldProps} />
          </section>
        </div>
        <div className="profile-dialog-footer">
          {requestError && <p className="profile-field-error profile-save-error brand-notice" data-tone="alert" role="alert">
            <TriangleAlert size={20} aria-hidden="true" />{t(requestError)}
          </p>}
          <div className="profile-dialog-actions">
            <button type="submit" className="brand-primary profile-save-button" disabled={busy || !changed} data-working={busy}>
              <span aria-live="polite">{t(busy ? 'Saving changes…' : 'Save changes')}</span>
              {busy && <ProcessingSpinner />}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
