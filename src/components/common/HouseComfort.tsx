import { t } from '../../data/language'
import './HouseComfort.css'

function ChickSvg({ bad }: { bad: boolean }) {
  return (
    <svg className="home-chick" data-alert={bad} viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="102" cy="190" rx="50" ry="7" fill="#000" opacity="0.18" />
      <path
        d="M50 122c0-38 22-66 52-66s52 28 52 66c0 32-22 54-52 54s-52-22-52-54z"
        fill="#FFF3DC"
        stroke="#E0CFAE"
        strokeWidth="3"
      />
      <path d="M74 66c-8-14 0-26 12-18 0-14 18-16 20-2 12-8 22 2 14 16z" fill="#F0442C" />
      <path
        d="M52 128c-14 6-14 28 6 34 10-6 14-24-6-34zM152 128c14 6 14 28-6 34-10-6-14-24 6-34z"
        fill="#F3DFBA"
        stroke="#E0CFAE"
        strokeWidth="2"
      />
      <circle cx="76" cy="112" r="8" fill="#FF8F7E" opacity="0.65" />
      <circle cx="128" cy="112" r="8" fill="#FF8F7E" opacity="0.65" />
      <path d="M94 102h16l-8 12z" fill="#F7A823" />
      <path
        d="M84 176v10M120 176v10M78 188h12M114 188h12"
        stroke="#F7A823"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {bad ? (
        <>
          <circle cx="84" cy="92" r="5" fill="#2A1A0E" />
          <circle cx="120" cy="92" r="5" fill="#2A1A0E" />
          <path d="M73 80l16 5M131 80l-16 5" stroke="#2A1A0E" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="102" cy="123" rx="6" ry="7" fill="#B83A22" />
          <path d="M150 60c-8 12-8 21 0 21s8-9 0-21z" fill="#5BB5F0" />
        </>
      ) : (
        <>
          <circle cx="84" cy="90" r="6" fill="#2A1A0E" />
          <circle cx="120" cy="90" r="6" fill="#2A1A0E" />
          <circle cx="86" cy="88" r="2" fill="#fff" />
          <circle cx="122" cy="88" r="2" fill="#fff" />
          <path d="M94 121q8 8 16 0" stroke="#7A3B00" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

type HouseComfortProps = {
  bad: boolean
  temperature: string
  temperatureLabel: string
  humidity: string
  humidityLabel: string
}

export default function HouseComfort({ bad, temperature, temperatureLabel, humidity, humidityLabel }: HouseComfortProps) {
  return (
    <div className="home-comfort" data-alert={bad}>
      <svg className="home-comfort-ring" viewBox="0 0 220 220" aria-hidden="true">
        <circle cx="110" cy="110" r="100" stroke="var(--ln)" />
        <circle cx="110" cy="110" r="100" stroke="var(--home-status-color)"
          pathLength="100" strokeDasharray="100" strokeDashoffset={bad ? 35 : 0} />
      </svg>
      <div className="home-mascot"><ChickSvg bad={bad} /></div>
      <div className="home-status">{t(bad ? 'Needs attention' : 'Optimal')}</div>
      <div className="home-reading home-reading-temp">
        <span className="sr-only">{t("Temperature")}</span>
        <b>{t(temperature)}</b>
        <span>{t(temperatureLabel)}</span>
      </div>
      <div className="home-reading home-reading-humidity">
        <span className="sr-only">{t("Humidity")}</span>
        <b>{t(humidity)}</b>
        <span>{t(humidityLabel)}</span>
      </div>
    </div>
  )
}
