import { t, setLanguage, getLanguageName, useAppLanguage } from '../data/language'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Fingerprint, TriangleAlert } from 'lucide-react'
import { PrivacyPolicyContent } from './PrivacyContent'
import { TermsContent } from './TermsContent'
import { PoultryLogoIcon, PoultryWordmark } from '../components/common/PoultryLogo'
import ProfileFields from '../components/common/ProfileFields'
import ProcessingSpinner from '../components/common/ProcessingSpinner'
import { nationalNumber, profileFieldErrors } from '../data/accountProfile'
import { withMinimumDuration } from '../data/loading'
import { useTheme } from '../context/useTheme'
import { useAuth } from '../context/useAuth'
import type { AccountContact, AccountProfileInput, AuthSession } from '../data/authApi'
import { deviceSessionInfo, fingerprintCanceled, hasDeviceSession } from '../data/deviceSession'
import type { DeviceSessionInfo, RestoredDeviceSession } from '../data/deviceSession'
import './auth.css'
import './privacy.css'

type View = 'welcome' | 'login' | 'fingerprint' | 'signup' | 'forgot'
type ContactMode = 'phone' | 'email'
type Contact = { mode: ContactMode; phone: string; email: string }
type LegalDocument = 'terms' | 'privacy'

const emptyContact: Contact = { mode: 'phone', phone: '', email: '' }
const emptyProfile: AccountProfileInput = { full_name: '', birthdate: '', location: '', farm_name: '', farm_address: '', house_count: '', preferred_language: '' }
const signupTitles = ['Personal details', 'Farm details', 'Your preferences']

function accountContact(contact: Contact): AccountContact {
  return contact.mode === 'email' ? { email: contact.email.trim() } : { phone_number: contact.phone.trim() }
}

function contactError(contact: Contact) {
  const value = contact[contact.mode].trim()
  if (contact.mode === 'email') {
    if (!value) return 'Enter your email address.'
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
      ? ''
      : 'Enter an email address like name@example.com.'
  }

  if (!value) return 'Enter your mobile number.'
  return nationalNumber(value)
    ? ''
    : 'Enter a valid Philippine mobile number.'
}

function passwordStrength(password: string) {
  const mixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password)
  const numberOrSymbol = /[0-9]|[^A-Za-z0-9\s]/.test(password)
  if (!password) return 0
  if (password.length < 8) return 1
  return 1 + Number(mixedCase) + Number(numberOrSymbol) + Number(password.length >= 12)
}

function Field({
  id, label, type, value, onChange, onBlur, placeholder, error, autoComplete, hint, modeSwitch,
}: {
  id: string
  label: string
  type: 'text' | 'email' | 'tel' | 'password'
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  error?: string
  autoComplete: string
  hint?: string
  modeSwitch?: { label: string; onClick: () => void }
}) {
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  const phone = type === 'tel'
  const description = [phone && id + '-prefix', hint && id + '-hint', error && id + '-error']
    .filter(Boolean).join(' ')

  return (
    <div className={'auth-f' + (error ? ' auth-bad' : '')}>
      <div className="auth-field-header">
        <label htmlFor={id} className="auth-field-title">{t(label)}</label>
        {modeSwitch && (
          <button type="button" className="auth-field-mode-btn" onClick={modeSwitch.onClick}>
            {t(modeSwitch.label)}
          </button>
        )}
      </div>
      <div className="auth-field-body">
        {phone && <span id={id + '-prefix'} className="auth-prefix">+63</span>}
        <div className="auth-fl brand-input">
          <input
            id={id}
            name={id}
            type={password && visible ? 'text' : type}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            autoComplete={autoComplete}
            inputMode={phone ? 'tel' : undefined}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={description || undefined}
          />
          {password && (
            <button
              type="button"
              className="auth-show-btn"
              aria-label={t(visible ? 'Hide password' : 'Show password')}
              onClick={() => setVisible(!visible)}
            >
              {t(visible ? 'Hide' : 'Show')}
            </button>
          )}
        </div>
      </div>
      {hint && <p id={id + '-hint'} className="auth-field-hint">{t(hint)}</p>}
      {error && <div className="auth-err" id={id + '-error'}>{t(error)}</div>}
    </div>
  )
}

function ContactField({
  id, contact, onChange, error, login, onValidate,
}: {
  id: string
  contact: Contact
  onChange: (contact: Contact) => void
  error?: string
  onValidate?: (message: string) => void
  login?: boolean
}) {
  const phone = contact.mode === 'phone'
  return (
    <Field
      id={id}
      label={phone ? 'Mobile number' : 'Email address'}
      type={phone ? 'tel' : 'email'}
      value={contact[contact.mode]}
      onChange={(value) => onChange({ ...contact, [contact.mode]: value })}
      onBlur={() => {
        if (contact[contact.mode].trim()) onValidate?.(contactError(contact))
        if (!phone) return
        const digits = nationalNumber(contact.phone)
        if (!digits) return
        const formatted = digits.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3')
        if (formatted !== contact.phone) onChange({ ...contact, phone: formatted })
      }}
      placeholder={phone ? '9XX XXX XXXX' : 'name@email.com'}
      modeSwitch={{
        label: phone ? 'Use email instead' : 'Use mobile instead',
        onClick: () => onChange({ ...contact, mode: phone ? 'email' : 'phone' }),
      }}
      autoComplete={phone ? 'tel-national' : login ? 'username' : 'email'}
      error={error}
    />
  )
}

export default function AuthPage() {
  const { offline, signIn, register, signInWithFingerprint, startSession } = useAuth()
  const [view, setView] = useState<View>('welcome')
  const languageState = useAppLanguage()
  const [signupStep, setSignupStep] = useState(1)
  const languageUnavailable = view === 'signup' && signupStep === 3 && Boolean(languageState.pending || languageState.failed)
  const [loginContact, setLoginContact] = useState(emptyContact)
  const [signupContact, setSignupContact] = useState(emptyContact)
  const [loginPassword, setLoginPassword] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const { isDarkMode, setDarkMode } = useTheme()
  const [authTransition, setAuthTransition] = useState('')
  const [signupProfile, setSignupProfile] = useState(() => ({ ...emptyProfile, preferred_language: getLanguageName() }))
  const [agreedTerms, setAgreedTerms] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [legalDocument, setLegalDocument] = useState<LegalDocument>('terms')
  const [requestError, setRequestError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [remember, setRemember] = useState(false)
  const [deviceInfo, setDeviceInfo] = useState<DeviceSessionInfo | null>(null)
  const [unlockedSession, setUnlockedSession] = useState<RestoredDeviceSession | null>(null)
  const [largeText, setLargeText] = useState(false)
  const pageRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const focusHeading = useRef(false)
  const invalidInput = useRef('')
  const submitting = useRef(false)
  const pwStr = passwordStrength(signupPassword)
  const working = pending || unlockedSession !== null
  const canUseFingerprint = Boolean(deviceInfo?.fingerprint && deviceInfo.locked)
  const isSignIn = view === 'login' || view === 'fingerprint'
  const title = view === 'signup' ? signupTitles[signupStep - 1]
    : isSignIn ? deviceInfo?.firstName ? `${t('Welcome back')}, ${deviceInfo.firstName}` : 'Welcome back'
    : view === 'forgot' ? 'Password recovery' : 'Check on your flock, wherever you are.'

  useEffect(() => {
    if (!hasDeviceSession()) return
    let mounted = true
    void deviceSessionInfo().then((info) => { if (mounted) setDeviceInfo(info) }).catch(() => {})
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false
      pageRef.current?.querySelector('.auth-content')?.scrollTo({ top: 0 })
      headingRef.current?.focus({ preventScroll: true })
    }
  }, [view, signupStep])

  useEffect(() => {
    if (invalidInput.current) {
      const field = document.getElementById(invalidInput.current)
      field?.focus({ preventScroll: true })
      field?.scrollIntoView({ block: 'nearest' })
      invalidInput.current = ''
    }
  }, [errors])

  useEffect(() => {
    if (!unlockedSession) return
    const duration = 220
    const timer = window.setTimeout(() => startSession(unlockedSession.session, unlockedSession.offline), duration)
    return () => window.clearTimeout(timer)
  }, [startSession, unlockedSession])

  useEffect(() => {
    const revealField = () => {
      const field = document.activeElement
      if (!(field instanceof HTMLInputElement) || !pageRef.current?.contains(field)) return
      if (window.innerHeight <= 540) field.closest('.auth-f, .profile-field')?.scrollIntoView({ block: 'nearest' })
    }
    window.addEventListener('resize', revealField)
    return () => window.removeEventListener('resize', revealField)
  }, [])

  function changeView(next: View) {
    if (next === view) return
    setErrors({})
    setRequestError('')
    setNotice('')
    focusHeading.current = true
    setAuthTransition(view === 'login' && next === 'signup' ? 'forward'
      : view === 'signup' && next === 'login' ? 'back' : '')
    setView(next)
  }

  function changeSignupStep(step: number) {
    setErrors({})
    setRequestError('')
    focusHeading.current = true
    setSignupStep(step)
  }

  function updateField<T>(id: string, update: (value: T) => void) {
    return (value: T) => {
      update(value)
      if (requestError) setRequestError('')
      if (errors[id]) setErrors((previous) => ({ ...previous, [id]: '' }))
    }
  }

  function validate(fields: Record<string, string>) {
    const firstInvalid = Object.keys(fields).find((id) => fields[id])
    if (!firstInvalid) return true
    invalidInput.current = firstInvalid
    setErrors(fields)
    return false
  }

  async function sendAccountRequest<T>(send: () => Promise<T>, onComplete: (result: T) => void) {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setRequestError('')
    try {
      onComplete(await withMinimumDuration(send))
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Account access is unavailable. Try again shortly.')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  function finishSignIn(session: AuthSession, offline = false) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) startSession(session, offline)
    else setUnlockedSession({ session, offline })
  }

  function loginWithFingerprint() {
    void sendAccountRequest(async () => {
      try {
        const saved = await signInWithFingerprint()
        if (!saved) {
          setDeviceInfo(await deviceSessionInfo())
          throw new Error('Your saved session expired. Log in with your password.')
        }
        return saved
      } catch (error) {
        if (fingerprintCanceled(error)) return null
        throw error
      }
    }, (saved) => {
      if (saved) finishSignIn(saved.session, saved.offline)
    })
  }

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || unlockedSession) return
    if (validate({
      'login-contact': contactError(loginContact),
      'login-pw': loginPassword.trim() ? '' : 'Enter your password.',
    })) {
      void sendAccountRequest(() => signIn(accountContact(loginContact), loginPassword, remember, deviceInfo), (session) => {
        setLoginPassword('')
        finishSignIn(session)
      })
    }
  }

  function submitSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || unlockedSession) return
    if (languageUnavailable) return
    const profileErrors = profileFieldErrors('signup', signupProfile, false)
    const passwordLength = [...signupPassword].length
    if (signupStep === 1) {
      if (validate({
        'signup-name': !signupProfile.full_name.trim() ? 'Enter a name.'
          : signupProfile.full_name.trim().length > 150 ? 'Use 150 characters or fewer.' : '',
        'signup-contact': contactError(signupContact),
        'signup-pw': passwordLength < 8 || !signupPassword.trim()
          ? 'Enter at least 8 characters.' : passwordLength > 128 ? 'Use 128 characters or fewer.' : '',
        'signup-confirm': !confirmPassword ? 'Enter your password again.' :
          signupPassword !== confirmPassword ? 'The passwords differ. Enter the same password in both fields.' : '',
      })) changeSignupStep(2)
    } else if (signupStep === 2) {
      if (validate({ 'signup-house_count': profileErrors['signup-house_count'] })) changeSignupStep(3)
    } else if (validate({
      'signup-terms': agreedTerms ? '' : 'Agree to the Terms of Use and Privacy Policy to continue.',
    })) {
      void sendAccountRequest(() => register(accountContact(signupContact), signupProfile, signupPassword), () => {
        setLoginContact(signupContact)
        setLoginPassword('')
        setSignupPassword('')
        setConfirmPassword('')
        setSignupContact(emptyContact)
        setSignupProfile({ ...emptyProfile, preferred_language: getLanguageName() })
        setAgreedTerms(false)
        setSignupStep(1)
        changeView('login')
        setNotice('Account created. Log in with your new password.')
      })
    }
  }

  function openLegalDocument(document: LegalDocument) {
    setLegalDocument(document)
    dialogRef.current?.showModal()
  }

  const loginView = (
    <form id="login-form" className="auth-v" noValidate onSubmit={submitLogin}>
      {notice && <p className="auth-sub" role="status">{t(notice)}</p>}
      <ContactField id="login-contact" contact={loginContact} login
        onChange={updateField('login-contact', setLoginContact)} error={errors['login-contact']} />
      <Field id="login-pw" label="Password" type="password"
        value={loginPassword} onChange={updateField('login-pw', setLoginPassword)}
        autoComplete="current-password" placeholder={t("Enter your password")} error={errors['login-pw']} />
      <button type="button" className="auth-lnk auth-forgot" disabled={pending} onClick={() => changeView('forgot')}>{t("Forgot password?")}</button>
      {deviceInfo && !canUseFingerprint && (
        <label className="auth-chk auth-remember">
          <input type="checkbox" checked={remember} disabled={working} aria-labelledby="auth-remember-title"
            aria-describedby="auth-remember-hint" onChange={(event) => setRemember(event.target.checked)} />
          <span>
            <strong id="auth-remember-title">{t("Remember this phone")}</strong>
            <span id="auth-remember-hint">{t("Skip typing your password next time.")}</span>
          </span>
        </label>
      )}
    </form>
  )

  function signupFields(names: (keyof AccountProfileInput)[]) {
    return <ProfileFields names={names} prefix="signup" details={signupProfile} errors={errors}
      onChange={(name, value) => updateField('signup-' + name, (next: string) => {
        if (name === 'preferred_language') setLanguage(next)
        setSignupProfile((previous) => ({ ...previous, [name]: next }))
      })(value)} />
  }

  const signupView = (
    <form key={signupStep} id="signup-form" className="auth-v" noValidate onSubmit={submitSignup}>
      {signupStep === 1 && (
        <>
          <Field id="signup-name" label="Full name" type="text"
            value={signupProfile.full_name}
            onChange={updateField('signup-name', (full_name: string) => {
              setSignupProfile((previous) => ({ ...previous, full_name }))
            })}
            autoComplete="name" placeholder={t("Enter your full name")} error={errors['signup-name']} />
          <ContactField id="signup-contact" contact={signupContact}
            onValidate={(message) => setErrors((previous) => ({ ...previous, 'signup-contact': message }))}
            onChange={updateField('signup-contact', setSignupContact)} error={errors['signup-contact']} />
          <Field id="signup-pw" label="Password" type="password"
            value={signupPassword} onChange={updateField('signup-pw', setSignupPassword)}
            autoComplete="new-password" placeholder={t("Choose a password")}
            hint={signupPassword ? undefined : "Use at least 8 characters."} error={errors['signup-pw']} />
          {pwStr > 0 && (
            <>
              <div className={'auth-str auth-s' + pwStr} aria-hidden="true">
                <i /><i /><i /><i />
              </div>
              <p className="auth-field-hint">{t("Password strength: ")}{t(['', 'Weak', 'Fair', 'Good', 'Strong'][pwStr])}.
              </p>
            </>
          )}
          <Field id="signup-confirm" label="Confirm password" type="password"
            value={confirmPassword} onChange={updateField('signup-confirm', setConfirmPassword)}
            autoComplete="new-password" placeholder={t("Re-enter your password")} error={errors['signup-confirm']} />
        </>
      )}
      {signupStep === 2 && signupFields(['farm_name', 'farm_address', 'house_count'])}
      {signupStep === 3 && (
        <>
          {signupFields(['preferred_language'])}
          <div className="profile-field">
            <label htmlFor="signup-theme">{t("Appearance on this device")}</label>
            <div className="profile-input brand-input">
              <select id="signup-theme" value={isDarkMode ? 'dark' : 'light'}
                onChange={(event) => setDarkMode(event.target.value === 'dark')}>
                <option value="light">{t("Light mode")}</option>
                <option value="dark">{t("Dark mode")}</option>
              </select>
            </div>
          </div>
          <div className={'auth-f' + (errors['signup-terms'] ? ' auth-bad' : '')}>
            <label className={'auth-chk' + (errors['signup-terms'] ? ' auth-bad' : '')}>
              <input id="signup-terms" type="checkbox" required checked={agreedTerms}
                aria-invalid={errors['signup-terms'] ? true : undefined}
                aria-describedby={errors['signup-terms'] ? 'signup-terms-error' : undefined}
                onChange={(event) => updateField('signup-terms', setAgreedTerms)(event.target.checked)} />{t("I agree to the Terms of Use and Privacy Policy.")}</label>
            {errors['signup-terms'] && <div id="signup-terms-error" className="auth-err">{t(errors['signup-terms'])}</div>}
            <div className="auth-policy-actions">
              <button type="button" className="auth-lnk" onClick={() => openLegalDocument('terms')}>{t("Terms of Use")}</button>
              <button type="button" className="auth-lnk" onClick={() => openLegalDocument('privacy')}>{t("Privacy Policy")}</button>
            </div>
          </div>
        </>
      )}
    </form>
  )

  const forgotView = (
    <section className="auth-v">
      <p className="auth-sub">{t("For help with a farm account, contact the person who set up PoultryPoint for your farm.")}</p>
    </section>
  )


  return (
    <main ref={pageRef} className="auth-page" data-large-text={largeText} aria-labelledby="auth-heading">
      <div className="auth-layout" data-v={view} data-unlocked={Boolean(unlockedSession)} inert={Boolean(unlockedSession)}>
        <header className="auth-toolbar">
          {view === 'welcome' ? <PoultryWordmark className="auth-wordmark" /> : (
            <button type="button" className="auth-lnk auth-back" disabled={working} onClick={() => {
              if (view === 'forgot') changeView('login')
              else if (view === 'signup' && signupStep > 1) changeSignupStep(signupStep - 1)
              else changeView('welcome')
            }}><ArrowLeft aria-hidden="true" />{t(" Back")}</button>
          )}
          <button type="button" className="auth-text-size" aria-label={t("Larger text")} title={t("Toggle larger text")} aria-pressed={largeText}
            onClick={() => setLargeText(!largeText)}>{t("Larger text")}</button>
        </header>
        {view === 'welcome' && (
          <div className="auth-welcome-preview">
          <div className="auth-brand-mark">
            <PoultryLogoIcon size="82%" />
          </div>
          <p><strong>{t("House 01")}</strong>{t(" · Example reading")}<br />{t("Temperature 27 °C · Humidity 62%")}</p>
          </div>
        )}
        <div key={view} className="auth-content" data-transition={authTransition} inert={pending} aria-busy={pending}>
          {view === 'signup' && (
            <>
              <div className="auth-progress" aria-hidden="true">
                {[1, 2, 3].map((step) => <span key={step} data-complete={step <= signupStep} />)}
              </div>
              <p className="auth-step">{t("Step ")}{signupStep}{t(" of 3")}</p>
            </>
          )}
          <h1 key={title} id="auth-heading" ref={headingRef} tabIndex={-1}>{t(title)}</h1>
          {view === 'welcome' && <p className="auth-intro">{t("See your houses, readings, and alerts in one place.")}</p>}
          {view === 'login' && <p className="auth-intro">{t("Log in with the ")}{t(loginContact.mode === 'phone' ? 'mobile number' : 'email address')}{t(" you registered.")}</p>}
          {view === 'fingerprint' && <p className="auth-intro">{t("Touch your phone’s fingerprint sensor.")}</p>}
          {view === 'login' && loginView}
          {view === 'signup' && signupView}
          {view === 'forgot' && forgotView}
        </div>
        <footer className="auth-actions">
          {view === 'welcome' && !canUseFingerprint && (
            <>
              <button type="button" className="auth-btn brand-primary" onClick={() => changeView('login')}>{t("Log in")}</button>
              <button type="button" className="auth-btn brand-secondary" onClick={() => changeView('signup')}>{t("Create account")}</button>
            </>
          )}
          {(view === 'fingerprint' || (view === 'welcome' && canUseFingerprint)) && (
            <>
              {requestError && <p className="auth-request-error brand-notice" data-tone="alert" role="alert"><TriangleAlert size={20} aria-hidden="true" />{t(requestError)}</p>}
              <button type="button" className="auth-btn auth-fingerprint brand-primary" disabled={working || !canUseFingerprint}
                data-working={working}
                onClick={() => {
                  if (view === 'welcome') changeView('fingerprint')
                  loginWithFingerprint()
                }}>
                {working ? <ProcessingSpinner /> : <Fingerprint aria-hidden="true" />}
                <span aria-live="polite">{t(working ? 'Checking fingerprint…' : 'Log in with fingerprint')}</span>
              </button>
              <button type="button" className="auth-btn brand-secondary" disabled={working}
                onClick={() => changeView('login')}>{t("Use password instead")}</button>
            </>
          )}
          {(view === 'login' || view === 'signup') && (
            <>
              {requestError && <p className="auth-request-error brand-notice" data-tone="alert" role="alert"><TriangleAlert size={20} aria-hidden="true" />{t(requestError)}</p>}
              {offline && !requestError && <p className="auth-connection brand-notice" role="status">{t("Connect to log in or create an account.")}</p>}
              <button type="submit" form={view + '-form'} className="auth-btn brand-primary" disabled={working || languageUnavailable} data-working={working}>
                <span aria-live="polite">
                  {t(working ? (view === 'login' ? 'Logging in…' : 'Creating account…')
                    : view === 'login' ? 'Log in' : signupStep === 3 ? 'Create account' : 'Continue')}
                </span>
                {working && <ProcessingSpinner />}
              </button>
              {view === 'login' && (
                <p className="auth-account-link">{t("New here?")}{' '}
                  <button type="button" className="auth-lnk" disabled={working} onClick={() => changeView('signup')}>{t("Create an account")}</button>
                </p>
              )}
              {view === 'signup' && signupStep === 1 && (
                <p className="auth-account-link">{t("Already registered?")}{' '}
                  <button type="button" className="auth-lnk" onClick={() => changeView('login')}>{t("Log in")}</button>
                </p>
              )}
            </>
          )}
          {view === 'forgot' && (
            <button type="button" className="auth-btn brand-primary" onClick={() => changeView('login')}>{t("Back to log in")}</button>
          )}
        </footer>
      </div>
      <dialog ref={dialogRef} className="auth-legal brand-card" aria-labelledby="auth-legal-title">
        <div className="auth-legal-header">
          <h2 id="auth-legal-title">{t(legalDocument === 'terms' ? 'Terms of Use' : 'Privacy Policy')}</h2>
          <form method="dialog"><button className="auth-lnk">{t("Close")}</button></form>
        </div>
        <div className="auth-legal-body" key={legalDocument}>
          {legalDocument === 'terms' ? <TermsContent /> : <PrivacyPolicyContent />}
        </div>
      </dialog>
    </main>
  )
}
