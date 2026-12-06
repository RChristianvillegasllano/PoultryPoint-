import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Account, AccountProfileInput } from '../../data/authApi'
import { profileFieldErrors } from '../../data/accountProfile'
import ProfileFields from './ProfileFields'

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
  const savedDetails: AccountProfileInput = {
    full_name: account.full_name,
    birthdate: account.birthdate ?? '',
    location: account.location ?? '',
    farm_name: account.farm_name ?? '',
  }
  const [details, setDetails] = useState(savedDetails)
  const changed = (Object.keys(details) as (keyof AccountProfileInput)[])
    .some((key) => details[key].trim() !== savedDetails[key].trim())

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
    fitPanel()
    viewport.addEventListener('resize', fitPanel)
    viewport.addEventListener('scroll', fitPanel)
    return () => {
      viewport.removeEventListener('resize', fitPanel)
      viewport.removeEventListener('scroll', fitPanel)
    }
  }, [])

  useLayoutEffect(() => {
    if (!errorFocus.current) return
    dialog.current?.querySelector<HTMLInputElement>('#' + errorFocus.current)?.focus()
    errorFocus.current = ''
  }, [errors])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current || !changed) return
    const nextErrors = profileFieldErrors('edit-profile', details)
    const firstError = Object.keys(nextErrors)[0]
    errorFocus.current = firstError ?? ''
    setErrors(nextErrors)
    if (firstError) return

    saving.current = true
    setBusy(true)
    setRequestError('')
    try {
      await onSave(details)
      dialog.current?.close('saved')
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Could not save your profile. Try again.')
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} className="profile-dialog" aria-labelledby="edit-profile-title"
      onCancel={(event) => { if (saving.current) event.preventDefault() }}
      onClose={() => onClose(dialog.current?.returnValue === 'saved')}>
      <header className="profile-dialog-header">
        <h2 id="edit-profile-title" ref={heading} tabIndex={-1}>Edit profile</h2>
      </header>
      <form className="profile-dialog-form" onSubmit={submit} noValidate>
        <div className="profile-dialog-body">
          <ProfileFields prefix="edit-profile" details={details} errors={errors} disabled={busy}
            onChange={(name, value) => {
              setDetails((previous) => ({ ...previous, [name]: value }))
              setErrors((previous) => ({ ...previous, ['edit-profile-' + name]: '' }))
              setRequestError('')
            }} />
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
