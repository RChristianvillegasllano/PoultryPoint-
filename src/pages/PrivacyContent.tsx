import { useLayoutEffect, useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import './privacy.css'

export function PrivacyPolicyContent() {
  return (
    <article className="pp">
      <p className="pp-updated">Last updated December 6, 2026</p>
      <p className="pp-lead">
        PoultryPoint is a flock monitoring app for poultry houses. It shows temperature, humidity,
        sound, and how the birds are moving, and it tells you when a house needs a look. This
        policy explains what information the website, web dashboard, and Android app handle.
      </p>
      <ul className="pp-toc">
        <li><a href="#account">Your account</a></li>
        <li><a href="#house">House readings</a></li>
        <li><a href="#device">On your device</a></li>
        <li><a href="#use">How we use it</a></li>
        <li><a href="#share">Sharing</a></li>
        <li><a href="#keep">How long we keep it</a></li>
        <li><a href="#choices">Your choices</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>

      <h2 id="account">Information you give us</h2>
      <p>When you create an account, we ask for:</p>
      <ul>
        <li><strong>Your name</strong></li>
        <li><strong>A Philippine mobile number or an email address</strong>, used to sign in and to send a reset message if you forget your password</li>
        <li><strong>A password</strong></li>
        <li><strong>Your birthdate</strong> and your <strong>home address</strong></li>
        <li>Your farm name and address, number of houses and cages, and preferred language, if you enter them</li>
        <li>Your confirmation that you agree to the Terms of Service and this Privacy Policy</li>
      </ul>
      <p>
        You can choose “keep me signed in” on this device. If you turn on fingerprint sign-in, that
        check stays on your phone. PoultryPoint does not receive, store, or upload your fingerprint.
      </p>

      <h2 id="house">Information from the poultry house</h2>
      <p>
        PoultryPoint is built to show conditions inside a house, not to identify people. Depending
        on the sensors connected to a house, that can include:
      </p>
      <ul>
        <li>Temperature and humidity</li>
        <li>Sound level and patterns such as noise bursts, coughing, and distress calls</li>
        <li>Movement and where birds spend time, such as feeders, drinkers, resting areas, and walkways</li>
        <li>Alerts, for example when a house is too warm or sound activity is unusually high</li>
      </ul>
      <p>
        Coop microphones are used to judge flock comfort. The app is not built to recognize voices.
        If a person speaks near a house microphone, that sound can be part of the reading.
      </p>
      <p>
        Sensor hardware (such as an ESP32 sending readings through an MQTT broker) may be connected
        in a later setup. Until then, the app can show <strong>demonstration data</strong> so you can
        try the screens. Those sample readings are not measurements from your birds.
      </p>
      <p>
        If you allow alerts, we use your mobile number or the phone’s notification channel to send
        SMS or push messages about the house.
      </p>

      <h2 id="device">Information stored on your device</h2>
      <p>
        Light or dark mode is saved in local storage on the device so the app can open in the look
        you chose. Text-size and similar display choices in the Android app stay on the phone. We
        do not use that preference to advertise to you.
      </p>
      <p>
        The website loads fonts from Google Fonts. When a page loads, Google may receive your IP
        address as part of delivering those font files. PoultryPoint does not run advertising
        cookies or sell browsing data.
      </p>

      <h2 id="use">How we use information</h2>
      <ul>
        <li>To create your account and let you sign in</li>
        <li>To show house conditions, history, and alerts for the farm you set up</li>
        <li>To send a password reset or an alert you asked for</li>
        <li>To remember display choices on your device</li>
        <li>To fix problems and keep the app working</li>
      </ul>
      <p>We do not sell personal information, and we do not use it for advertising.</p>

      <h2 id="share">Who we share it with</h2>
      <p>We share information only as needed to run PoultryPoint:</p>
      <ul>
        <li>A text-message or push service, when you receive alerts</li>
        <li>A telemetry broker, when house sensors are connected</li>
        <li>Someone you authorize to manage the same farm</li>
        <li>A request we are required to answer under the law</li>
      </ul>

      <h2 id="keep">How long we keep it</h2>
      <p>
        Account and farm details stay while your account is open. House readings and alerts stay so
        you can look back at conditions. You can ask us to delete the personal information on your
        account. Readings that can no longer be tied to you may remain as part of the farm’s history.
      </p>

      <h2 id="choices">Your choices and rights</h2>
      <p>
        You can update your sign-in details, turn alerts off in your phone settings, and choose not
        to use fingerprint sign-in. Under the Philippine Data Privacy Act of 2012 (Republic Act No.
        10173), you may ask to access, correct, or delete personal information we hold about you,
        or object to a use of it. You may also raise a concern with the National Privacy Commission.
      </p>
      <p>
        PoultryPoint is for farm operators. We do not knowingly collect personal information from
        children.
      </p>
      <p>
        Keep your phone locked and do not share your password. No way of storing or sending
        information is perfectly secure.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If this policy changes, we will update the date at the top of this page. For an important
        change, we will also show a notice in the app when we can. Using PoultryPoint after the
        updated date means you accept the new policy.
      </p>

      <div className="pp-card">
        <h2 id="contact">Contact</h2>
        <p>
          PoultryPoint does not publish a public support inbox yet. To ask about your information,
          contact the person who set PoultryPoint up for your farm, or use the mobile number or
          email on your account when you write to them.
        </p>
      </div>
    </article>
  )
}

export function PrivacySheet({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="privacy-sheet brand-page-surface" aria-labelledby="privacy-sheet-title" onClose={onClose}>
      <div className="privacy-sheet-bar">
        <form method="dialog">
          <button type="submit" className="brand-back" aria-label="Back to Settings"><ArrowLeft aria-hidden="true" /></button>
        </form>
        <h1 id="privacy-sheet-title" className="brand-page-title">Privacy policy</h1>
      </div>
      <div className="privacy-sheet-body">
        <div className="privacy-sheet-document brand-card"><PrivacyPolicyContent /></div>
      </div>
    </dialog>
  )
}
