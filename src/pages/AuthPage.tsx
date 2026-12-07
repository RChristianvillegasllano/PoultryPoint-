import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Fingerprint, LogIn, UserRoundPlus } from 'lucide-react'
import { PrivacyPolicyContent } from './PrivacyContent'
import { TermsContent } from './TermsContent'
import AuthBarnRoof from '../components/common/AuthBarnRoof'
import { PoultryLogoIcon } from '../components/common/PoultryLogo'
import ProfileFields from '../components/common/ProfileFields'
import { nationalNumber, profileFieldErrors } from '../data/accountProfile'
import { useAuth } from '../context/useAuth'
import type { AccountContact, AccountProfileInput, AuthSession } from '../data/authApi'
import { deviceSessionInfo, fingerprintCanceled, hasDeviceSession } from '../data/deviceSession'
import type { DeviceSessionInfo, RestoredDeviceSession } from '../data/deviceSession'
import './auth.css'
import './privacy.css'

type View = 'welcome' | 'login' | 'fingerprint' | 'signup' | 'forgot'
type ContactMode = 'phone' | 'email'
type Contact = { mode: ContactMode; phone: string; email: string }
type Look = 'fwd' | 'down'
type Wing = 'down' | 'hide' | 'peek'
type Mood = 'idle' | 'oops'
type LegalDocument = 'terms' | 'privacy'

const emptyContact: Contact = { mode: 'phone', phone: '', email: '' }
const emptyProfile: AccountProfileInput = { full_name: '', birthdate: '', location: '', farm_name: '' }
const signupTitles = ['Create your account', 'Profile details', 'Make a password']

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

const IC = {
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 8l9 6 9-6" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18h2" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="3" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  chevron: <path d="M15 5l-7 7 7 7" />,
  arrow: <path d="M5 12h13m-6-6 6 6-6 6" />,
}

const Ic = ({ name }: { name: keyof typeof IC }) => (
  <span className="auth-ic" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">{IC[name]}</svg>
  </span>
)


function Field({
  id, label, type, icon, value, onChange, onBlur, placeholder, error, autoComplete, hint, modeSwitch,
}: {
  id: string
  label: string
  type: 'text' | 'email' | 'tel' | 'password'
  icon: keyof typeof IC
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
        <label htmlFor={id} className="auth-field-title">{label}</label>
        {modeSwitch && (
          <button type="button" className="auth-field-mode-btn" onClick={modeSwitch.onClick}>
            {modeSwitch.label}
          </button>
        )}
      </div>
      <div className="auth-fl brand-input">
        <Ic name={icon} />
        {phone && <span id={id + '-prefix'} className="auth-prefix">+63</span>}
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
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {hint && <p id={id + '-hint'} className="auth-field-hint">{hint}</p>}
      {error && <div className="auth-err" id={id + '-error'}>{error}</div>}
    </div>
  )
}

function ContactField({
  id, contact, onChange, error, login,
}: {
  id: string
  contact: Contact
  onChange: (contact: Contact) => void
  error?: string
  login?: boolean
}) {
  const phone = contact.mode === 'phone'
  return (
    <Field
      id={id}
      label={phone ? 'Mobile number' : 'Email address'}
      type={phone ? 'tel' : 'email'}
      icon={phone ? 'phone' : 'mail'}
      value={contact[contact.mode]}
      onChange={(value) => onChange({ ...contact, [contact.mode]: value })}
      onBlur={phone ? () => {
        const digits = nationalNumber(contact.phone)
        if (!digits) return
        const formatted = digits.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3')
        if (formatted !== contact.phone) onChange({ ...contact, phone: formatted })
      } : undefined}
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
  const [signupStep, setSignupStep] = useState(1)
  const [returningToStep, setReturningToStep] = useState(false)
  const [loginContact, setLoginContact] = useState(emptyContact)
  const [signupContact, setSignupContact] = useState(emptyContact)
  const [loginPassword, setLoginPassword] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupProfile, setSignupProfile] = useState(emptyProfile)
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
  const [look, setLook] = useState<Look>('fwd')
  const [wing, setWing] = useState<Wing>('down')
  const [mood, setMood] = useState<Mood>('idle')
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
  const lights = unlockedSession ? 6 : view === 'signup' ? signupStep * 2 : isSignIn ? 2 : 0
  const title = view === 'signup' ? signupTitles[signupStep - 1]
    : isSignIn ? deviceInfo?.firstName ? `Welcome back, ${deviceInfo.firstName}` : 'Welcome back'
    : view === 'forgot' ? 'Password recovery' : 'Welcome to your farm'

  useEffect(() => {
    if (!hasDeviceSession()) return
    let mounted = true
    void deviceSessionInfo().then((info) => { if (mounted) setDeviceInfo(info) }).catch(() => {})
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false
      pageRef.current?.scrollTo({ top: 0 })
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
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 560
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
    setMood('idle')
    focusHeading.current = true
    setView(next)
  }

  function changeSignupStep(step: number) {
    setErrors({})
    setRequestError('')
    setMood('idle')
    setReturningToStep(step < signupStep)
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
    setMood('oops')
    return false
  }

  async function sendAccountRequest(send: () => Promise<void>) {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setRequestError('')
    try {
      await send()
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Account access is unavailable. Try again shortly.')
      setMood('oops')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  function openBarn(session: AuthSession, offline = false) {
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
        openBarn(saved.session, saved.offline)
      } catch (error) {
        if (fingerprintCanceled(error)) return
        throw error
      }
    })
  }

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (validate({
      'login-contact': contactError(loginContact),
      'login-pw': loginPassword.trim() ? '' : 'Enter your password.',
    })) {
      void sendAccountRequest(async () => {
        const session = await signIn(accountContact(loginContact), loginPassword, remember, deviceInfo)
        setLoginPassword('')
        openBarn(session)
      })
    }
  }

  function submitSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const passwordLength = [...signupPassword].length
    if (signupStep === 1) {
      if (validate({
        'signup-name': !signupProfile.full_name.trim() ? 'Enter a name.'
          : signupProfile.full_name.trim().length > 150 ? 'Use 150 characters or fewer.' : '',
        'signup-contact': contactError(signupContact),
      })) changeSignupStep(2)
    } else if (signupStep === 2) {
      if (validate(profileFieldErrors('signup', signupProfile, false))) changeSignupStep(3)
    } else if (validate({
      'signup-pw': passwordLength < 8 || !signupPassword.trim()
        ? 'Enter at least 8 characters.' : passwordLength > 128 ? 'Use 128 characters or fewer.' : '',
      'signup-terms': agreedTerms ? '' : 'Agree to the Terms of Use and Privacy Policy to continue.',
    })) {
      void sendAccountRequest(async () => {
        await register(accountContact(signupContact), signupProfile, signupPassword)
        setLoginContact(signupContact)
        setLoginPassword('')
        setSignupPassword('')
        setSignupContact(emptyContact)
        setSignupProfile(emptyProfile)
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
      {notice && <p className="auth-sub" role="status">{notice}</p>}
      <ContactField id="login-contact" contact={loginContact} login
        onChange={updateField('login-contact', setLoginContact)} error={errors['login-contact']} />
      <Field id="login-pw" label="Password" type="password" icon="lock"
        value={loginPassword} onChange={updateField('login-pw', setLoginPassword)}
        autoComplete="current-password" placeholder="Enter your password" error={errors['login-pw']} />
      <button type="button" className="auth-lnk auth-forgot" disabled={pending} onClick={() => changeView('forgot')}>
        Forgot password?
      </button>
      {deviceInfo && !canUseFingerprint && (
        <label className="auth-chk auth-remember">
          <input type="checkbox" checked={remember} disabled={working} aria-labelledby="auth-remember-title"
            aria-describedby="auth-remember-hint" onChange={(event) => setRemember(event.target.checked)} />
          <span>
            <strong id="auth-remember-title">Remember this phone</strong>
            <span id="auth-remember-hint">Skip typing your password next time.</span>
          </span>
        </label>
      )}
      <button type="button" className="auth-lnk auth-account-link" disabled={working}
        onClick={() => changeView('signup')}>New to PoultryPoint? <span>Create an account</span></button>
    </form>
  )

  const signupView = (
    <form key={signupStep} id="signup-form" className="auth-v" data-backward={returningToStep}
      noValidate onSubmit={submitSignup}>
      {signupStep === 1 && (
        <>
          <Field id="signup-name" label="Your name" type="text" icon="user"
            value={signupProfile.full_name}
            onChange={updateField('signup-name', (full_name: string) => {
              setSignupProfile((previous) => ({ ...previous, full_name }))
            })}
            autoComplete="name" placeholder="Marlon Santos" error={errors['signup-name']} />
          <ContactField id="signup-contact" contact={signupContact}
            onChange={updateField('signup-contact', setSignupContact)} error={errors['signup-contact']} />
        </>
      )}
      {signupStep === 2 && (
        <ProfileFields prefix="signup" details={signupProfile} errors={errors} includeName={false}
          onChange={(name, value) => updateField('signup-' + name, (next: string) => {
            setSignupProfile((previous) => ({ ...previous, [name]: next }))
          })(value)} />
      )}
      {signupStep === 3 && (
        <>
          <Field id="signup-pw" label="Password" type="password" icon="lock"
            value={signupPassword} onChange={updateField('signup-pw', setSignupPassword)}
            autoComplete="new-password" placeholder="Choose a password"
            hint="Use at least 8 characters." error={errors['signup-pw']} />
          {pwStr > 0 && (
            <>
              <div className={'auth-str auth-s' + pwStr} aria-hidden="true">
                <i /><i /><i /><i />
              </div>
              <p className="auth-field-hint">
                Password strength: {['', 'Weak', 'Fair', 'Good', 'Strong'][pwStr]}.
              </p>
            </>
          )}
          <p className="auth-sub">For a stronger password, use a longer phrase or mix letters, numbers, and symbols.</p>
          <div className={'auth-f' + (errors['signup-terms'] ? ' auth-bad' : '')}>
            <label className={'auth-chk' + (errors['signup-terms'] ? ' auth-bad' : '')}>
              <input id="signup-terms" type="checkbox" required checked={agreedTerms}
                aria-invalid={errors['signup-terms'] ? true : undefined}
                aria-describedby={errors['signup-terms'] ? 'signup-terms-error' : undefined}
                onChange={(event) => updateField('signup-terms', setAgreedTerms)(event.target.checked)} />
              I agree to the Terms of Use and Privacy Policy.
            </label>
            {errors['signup-terms'] && <div id="signup-terms-error" className="auth-err">{errors['signup-terms']}</div>}
            <div className="auth-policy-actions">
              <button type="button" className="auth-lnk" onClick={() => openLegalDocument('terms')}>Terms of Use</button>
              <button type="button" className="auth-lnk" onClick={() => openLegalDocument('privacy')}>Privacy Policy</button>
            </div>
          </div>
        </>
      )}
      {signupStep === 1 && (
        <button type="button" className="auth-lnk auth-account-link" onClick={() => changeView('login')}>
          Already have an account? <span>Log in</span>
        </button>
      )}
    </form>
  )

  const forgotView = (
    <section className="auth-v">
      <p className="auth-sub">
        For help with a farm account, contact the person who set up PoultryPoint for your farm.
      </p>
    </section>
  )


  return (
    <main ref={pageRef} className="auth-page brand-page-surface" data-large-text={largeText} aria-labelledby="auth-heading">
      <header className="auth-scene">
        <AuthBarnRoof />
        <div className="auth-beam">
          <button type="button" className="auth-beam-button auth-back-button" aria-label="Back"
            hidden={view === 'welcome'} disabled={working}
            onClick={() => {
              if (view === 'forgot') changeView('login')
              else if (view === 'signup' && signupStep > 1) changeSignupStep(signupStep - 1)
              else changeView('welcome')
            }}><Ic name="chevron" /></button>
          <div className="auth-sign brand-plate">
            <div className="auth-hen">
              <PoultryLogoIcon size="100%" mood={unlockedSession ? 'celebrating' : mood === 'oops' ? 'worried' : 'open'}
                gaze={look === 'down' ? 'down' : 'forward'} wing={wing} />
            </div>
            <span className="auth-wordmark">Poultry<span>Point</span></span>
          </div>
          <button type="button" className="auth-beam-button" aria-label="Bigger text" aria-pressed={largeText}
            onClick={() => setLargeText(!largeText)}>A+</button>
        </div>
      </header>
      <div className="auth-sheet brand-card" data-v={view} data-unlocked={Boolean(unlockedSession)}>
        <div className="auth-door auth-door-left" aria-hidden="true" />
        <div className="auth-door auth-door-right" aria-hidden="true" />
        <div className="auth-lights" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => <i key={index} data-on={index < lights} />)}
        </div>
        <div className="auth-plaque brand-plate">
          <h1 key={title} id="auth-heading" ref={headingRef} tabIndex={-1}>{title}</h1>
          {view === 'welcome' && <p>Check on your flock, wherever you are.</p>}
          {view === 'login' && <p>Log in to check on your flock.</p>}
          {view === 'fingerprint' && <p>Touch your phone’s fingerprint sensor.</p>}
          {view === 'signup' && <p>Step {signupStep} of 3</p>}
        </div>
        {(view === 'welcome' || unlockedSession) && (
          <div className="auth-barn-lock" aria-hidden="true">
            <svg className="auth-lock-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path className="auth-lock-shackle" d="M8 11V8a4 4 0 0 1 8 0v3" />
              <rect x="5" y="11" width="14" height="10" rx="3" />
            </svg>
          </div>
        )}
        <div
          className="auth-views"
          inert={Boolean(unlockedSession)}
          onFocus={(event) => {
            if (event.target instanceof HTMLInputElement) {
              setLook('down')
              setWing(event.target.type === 'password' ? 'hide' : event.target.id.endsWith('-pw') ? 'peek' : 'down')
            }
          }}
          onBlur={() => {
            setLook('fwd')
            setWing('down')
          }}
        >
          {view === 'login' && loginView}
          {view === 'signup' && signupView}
          {view === 'forgot' && forgotView}
        </div>
        <div className="auth-actions" inert={Boolean(unlockedSession)}>
          {view === 'welcome' && !canUseFingerprint && (
            <>
              <button type="button" className="auth-btn brand-primary" onClick={() => changeView('login')}>
                <LogIn aria-hidden="true" /> Log in
              </button>
              <button type="button" className="auth-btn brand-secondary" onClick={() => changeView('signup')}>
                <UserRoundPlus aria-hidden="true" /> Create account
              </button>
            </>
          )}
          {(view === 'fingerprint' || (view === 'welcome' && canUseFingerprint)) && (
            <>
              {requestError && <p className="auth-request-error brand-notice" data-tone="alert" role="alert"><PoultryLogoIcon size={30} mood="worried" />{requestError}</p>}
              <button type="button" className="auth-btn auth-fingerprint brand-primary" disabled={working || !canUseFingerprint}
                onClick={() => {
                  if (view === 'welcome') changeView('fingerprint')
                  loginWithFingerprint()
                }}>
                <Fingerprint aria-hidden="true" /> {working ? 'Checking fingerprint…' : 'Log in with fingerprint'}
              </button>
              <button type="button" className="auth-btn brand-secondary" disabled={working}
                onClick={() => changeView('login')}>Use password instead</button>
            </>
          )}
          {(view === 'login' || view === 'signup') && (
            <>
              {requestError && <p className="auth-request-error brand-notice" data-tone="alert" role="alert"><PoultryLogoIcon size={30} mood="worried" />{requestError}</p>}
              {offline && !requestError && <p className="auth-connection brand-notice" role="status">Connect to log in or create an account.</p>}
              <button type="submit" form={view + '-form'} className="auth-btn brand-primary" disabled={working} data-working={working}>
                <span aria-live="polite">
                  {working ? (view === 'login' ? 'Logging in…' : 'Creating account…')
                    : view === 'login' ? 'Log in' : signupStep === 3 ? 'Create account' : 'Continue'}
                </span>
                {working ? <span className="auth-spinner" aria-hidden="true" />
                  : <span className="auth-btn-arrow"><Ic name="arrow" /></span>}
              </button>
            </>
          )}
          {view === 'forgot' && (
            <button type="button" className="auth-btn brand-primary" onClick={() => changeView('login')}>Back to log in</button>
          )}
        </div>
      </div>
      <dialog ref={dialogRef} className="auth-legal brand-card" aria-labelledby="auth-legal-title">
        <div className="auth-legal-header">
          <h2 id="auth-legal-title">{legalDocument === 'terms' ? 'Terms of Use' : 'Privacy Policy'}</h2>
          <form method="dialog"><button className="auth-lnk">Close</button></form>
        </div>
        <div className="auth-legal-body" key={legalDocument}>
          {legalDocument === 'terms' ? <TermsContent /> : <PrivacyPolicyContent />}
        </div>
      </dialog>
    </main>
  )
}
