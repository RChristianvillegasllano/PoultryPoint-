import React, { useId } from 'react'

export interface PoultryLogoProps {
  size?: number | string
  className?: string
  style?: React.CSSProperties
  variant?: 'emblem' | 'appIcon'
  animated?: boolean
  mood?: 'open' | 'worried' | 'sleeping' | 'celebrating'
  gaze?: 'forward' | 'down'
  wing?: 'down' | 'hide' | 'peek'
}

/**
 * PoultryPoint Official Brand Logo Component
 * "A hen inside the comfort ring. Her cluck turns into signal waves that break through the ring and tell you how your flock is doing."
 */
export const PoultryLogoIcon: React.FC<PoultryLogoProps> = ({
  size = 40,
  className = '',
  style,
  variant = 'emblem',
  animated = false,
  mood = 'open',
  gaze = 'forward',
  wing = 'down',
}) => {
  const uid = useId().replace(/:/g, '')

  const dkId = `dk_${uid}`
  const bdId = `bd_${uid}`
  const scId = `sc_${uid}`
  const mgId = `mg_${uid}`
  const mkId = `mk_${uid}`
  const shId = `sh_${uid}`
  const cgId = `cg_${uid}`
  const wtId = `wt_${uid}`
  const bkId = `bk_${uid}`
  const bk2Id = `bk2_${uid}`
  const irId = `ir_${uid}`
  const blId = `bl_${uid}`
  const rgId = `rg_${uid}`
  const glId = `gl_${uid}`
  const b40Id = `b40_${uid}`
  const b6Id = `b6_${uid}`
  const dpId = `dp_${uid}`
  const bcId = `bc_${uid}`
  const dcId = `dc_${uid}`

  if (variant === 'appIcon') {
    return (
      <svg
        viewBox="0 0 512 512"
        width={size}
        height={size}
        className={className}
        style={{ display: 'block', ...style }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={dkId} cx=".3" cy=".18" r="1">
            <stop offset="0" stopColor="#1C9A67" />
            <stop offset=".55" stopColor="#0B4A31" />
            <stop offset="1" stopColor="#06110C" />
          </radialGradient>
          <linearGradient id={bdId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".55" stopColor="#FFF4DC" />
            <stop offset="1" stopColor="#F0DDB4" />
          </linearGradient>
          <linearGradient id={scId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFEFB" />
            <stop offset="1" stopColor="#F6E7C8" />
          </linearGradient>
          <linearGradient id={mgId} gradientUnits="userSpaceOnUse" x1="0" y1="338" x2="0" y2="430">
            <stop offset="0" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id={mkId} maskUnits="userSpaceOnUse" x="0" y="0" width="460" height="620">
            <rect width="460" height="620" fill={`url(#${mgId})`} />
          </mask>
          <linearGradient id={shId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#DDBF86" />
            <stop offset="1" stopColor="#F3E2BC" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={cgId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF9F90" />
            <stop offset=".55" stopColor="#FF6B5A" />
            <stop offset="1" stopColor="#E8443A" />
          </linearGradient>
          <linearGradient id={wtId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF8D7C" />
            <stop offset="1" stopColor="#E5453A" />
          </linearGradient>
          <linearGradient id={bkId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE08A" />
            <stop offset=".5" stopColor="#FFB82E" />
            <stop offset="1" stopColor="#EC9410" />
          </linearGradient>
          <linearGradient id={bk2Id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6A826" />
            <stop offset="1" stopColor="#CF7A00" />
          </linearGradient>
          <radialGradient id={irId}>
            <stop offset="0" stopColor="#FFE08A" />
            <stop offset=".6" stopColor="#FFB82E" />
            <stop offset="1" stopColor="#C97A06" />
          </radialGradient>
          <radialGradient id={blId}>
            <stop offset="0" stopColor="#FF8E7E" stopOpacity=".7" />
            <stop offset="1" stopColor="#FF8E7E" stopOpacity="0" />
          </radialGradient>
          <filter id={b40Id} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="40" />
          </filter>
          <filter id={b6Id} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <pattern id={dpId} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#fff" opacity=".1" />
          </pattern>
          <clipPath id={bcId}>
            <path d="M66 484C64 384 84 300 124 232C148 190 188 166 234 166C286 166 326 192 338 236C342 252 342 270 338 288C336 306 328 324 316 336C332 384 352 436 362 484L368 570L40 570L66 484Z" />
          </clipPath>
        </defs>
        <rect width="512" height="512" fill={`url(#${dkId})`} />
        <circle cx="440" cy="70" r="170" fill="#3DDC84" opacity=".36" filter={`url(#${b40Id})`} />
        <circle cx="60" cy="470" r="170" fill="#FFB82E" opacity=".22" filter={`url(#${b40Id})`} />
        <rect width="512" height="512" fill={`url(#${dpId})`} />
        <g transform="translate(-45 -14) scale(1.0)">
          <g>
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(190 204) rotate(-34) scale(0.84)" />
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(302 206) rotate(32) scale(0.78)" />
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(222 194) rotate(-13) scale(1.04)" />
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(262 192) rotate(9) scale(1.02)" />
            <path d="M-15 -34C-20 -54 -8 -76 0 -88" fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth="3.4" strokeLinecap="round" transform="translate(222 194) rotate(-13) scale(1.04)" />
            <path d="M-15 -34C-20 -54 -8 -76 0 -88" fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth="3.4" strokeLinecap="round" transform="translate(262 192) rotate(9) scale(1.02)" />
          </g>
          <path d="M66 484C64 384 84 300 124 232C148 190 188 166 234 166C286 166 326 192 338 236C342 252 342 270 338 288C336 306 328 324 316 336C332 384 352 436 362 484L368 570L40 570L66 484Z" fill={`url(#${bdId})`} />
          <g clipPath={`url(#${bcId})`}>
            <g mask={`url(#${mkId})`}>
              <path d="M7.0 530C7.0 577.1 23.5 606.0 40.0 606.0C56.5 606.0 73.0 577.1 73.0 530Z" fill={`url(#${scId})`} />
              <path d="M63.8 530C63.8 577.1 80.3 606.0 96.8 606.0C113.3 606.0 129.8 577.1 129.8 530Z" fill={`url(#${scId})`} />
              <path d="M120.5 530C120.5 577.1 137.0 606.0 153.5 606.0C170.0 606.0 186.5 577.1 186.5 530Z" fill={`url(#${scId})`} />
              <path d="M177.3 530C177.3 577.1 193.8 606.0 210.3 606.0C226.8 606.0 243.3 577.1 243.3 530Z" fill={`url(#${scId})`} />
              <path d="M234.0 530C234.0 577.1 250.5 606.0 267.0 606.0C283.5 606.0 300.0 577.1 300.0 530Z" fill={`url(#${scId})`} />
              <path d="M290.8 530C290.8 577.1 307.3 606.0 323.8 606.0C340.3 606.0 356.8 577.1 356.8 530Z" fill={`url(#${scId})`} />
              <path d="M347.6 530C347.6 577.1 364.1 606.0 380.6 606.0C397.1 606.0 413.6 577.1 413.6 530Z" fill={`url(#${scId})`} />
            </g>
            <path d="M66 484C64 384 84 300 124 232C132 218 142 206 154 196C126 262 112 340 120 430C102 456 82 472 66 484L50 570L120 570Z" fill={`url(#${shId})`} />
          </g>
          <circle cx="238" cy="286" r="30" fill={`url(#${blId})`} />
          <path d="M318 324C300 336 302 374 322 382C342 374 342 336 330 324Z" fill={`url(#${wtId})`} />
          <path d="M328 218C364 224 408 242 446 266C412 276 372 280 336 280Z" fill={`url(#${bkId})`} />
          <path d="M338 288C372 288 408 286 430 282C412 298 376 308 340 308Z" fill={`url(#${bk2Id})`} />
          <g transform="translate(282 240)">
            <circle r="22" fill="#E7CC98" opacity=".55" />
            <circle r="19" fill={`url(#${irId})`} stroke="#8A4B00" strokeOpacity=".55" strokeWidth="2" />
            <circle r="9.6" fill="#120A04" />
            <circle cx="-5.5" cy="-6.5" r="5.4" fill="#fff" />
            <circle cx="6" cy="6" r="2.4" fill="#fff" opacity=".8" />
          </g>
        </g>
        <g>
          <path d="M425 235A34 34 0 0 1 425 269" stroke="#8CFFC0" strokeWidth="13" strokeLinecap="round" fill="none" opacity=".6" filter={`url(#${b6Id})`} />
          <path d="M425 235A34 34 0 0 1 425 269" stroke="#8CFFC0" strokeWidth="13" strokeLinecap="round" fill="none" opacity="1" />
          <path d="M451 220A64 64 0 0 1 451 284" stroke="#3DDC84" strokeWidth="13" strokeLinecap="round" fill="none" opacity=".6" filter={`url(#${b6Id})`} />
          <path d="M451 220A64 64 0 0 1 451 284" stroke="#3DDC84" strokeWidth="13" strokeLinecap="round" fill="none" opacity="0.95" />
          <path d="M477 205A94 94 0 0 1 477 299" stroke="#FFB82E" strokeWidth="13" strokeLinecap="round" fill="none" opacity=".6" filter={`url(#${b6Id})`} />
          <path d="M477 205A94 94 0 0 1 477 299" stroke="#FFB82E" strokeWidth="13" strokeLinecap="round" fill="none" opacity="0.9" />
        </g>
      </svg>
    )
  }

  return (
    <svg
      viewBox="-16 -16 544 544"
      width={size}
      height={size}
      className={className}
      data-mood={mood}
      style={{
        display: 'block',
        ...(animated ? { animation: 'poultryFloat 6s ease-in-out infinite' } : {}),
        ...style,
      }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={dkId} cx=".3" cy=".18" r="1">
          <stop offset="0" stopColor="#1C9A67" />
          <stop offset=".55" stopColor="#0B4A31" />
          <stop offset="1" stopColor="#06110C" />
        </radialGradient>
        <linearGradient id={bdId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".55" stopColor="#FFF4DC" />
          <stop offset="1" stopColor="#F0DDB4" />
        </linearGradient>
        <linearGradient id={scId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFEFB" />
          <stop offset="1" stopColor="#F6E7C8" />
        </linearGradient>
        <linearGradient id={mgId} gradientUnits="userSpaceOnUse" x1="0" y1="338" x2="0" y2="430">
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id={mkId} maskUnits="userSpaceOnUse" x="0" y="0" width="460" height="620">
          <rect width="460" height="620" fill={`url(#${mgId})`} />
        </mask>
        <linearGradient id={shId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#DDBF86" />
          <stop offset="1" stopColor="#F3E2BC" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={cgId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9F90" />
          <stop offset=".55" stopColor="#FF6B5A" />
          <stop offset="1" stopColor="#E8443A" />
        </linearGradient>
        <linearGradient id={wtId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF8D7C" />
          <stop offset="1" stopColor="#E5453A" />
        </linearGradient>
        <linearGradient id={bkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset=".5" stopColor="#FFB82E" />
          <stop offset="1" stopColor="#EC9410" />
        </linearGradient>
        <linearGradient id={bk2Id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6A826" />
          <stop offset="1" stopColor="#CF7A00" />
        </linearGradient>
        <radialGradient id={irId}>
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset=".6" stopColor="#FFB82E" />
          <stop offset="1" stopColor="#C97A06" />
        </radialGradient>
        <radialGradient id={blId}>
          <stop offset="0" stopColor="#FF8E7E" stopOpacity=".7" />
          <stop offset="1" stopColor="#FF8E7E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={rgId} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#3DDC84" />
          <stop offset=".5" stopColor="#7DFFB4" />
          <stop offset="1" stopColor="#FFB82E" />
        </linearGradient>
        <linearGradient id={glId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={b40Id} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
        <filter id={b6Id} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <pattern id={dpId} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#fff" opacity=".1" />
        </pattern>
        <clipPath id={bcId}>
          <path d="M66 484C64 384 84 300 124 232C148 190 188 166 234 166C286 166 326 192 338 236C342 252 342 270 338 288C336 306 328 324 316 336C332 384 352 436 362 484L368 570L40 570L66 484Z" />
        </clipPath>
        <clipPath id={dcId}>
          <circle cx="256" cy="256" r="226" />
        </clipPath>
      </defs>

      <circle cx="256" cy="256" r="226" fill={`url(#${dkId})`} />

      <g clipPath={`url(#${dcId})`}>
        <circle cx="430" cy="110" r="150" fill="#3DDC84" opacity=".38" filter={`url(#${b40Id})`} />
        <circle cx="90" cy="440" r="160" fill="#FFB82E" opacity=".24" filter={`url(#${b40Id})`} />
        <rect width="512" height="512" fill={`url(#${dpId})`} />

        <g transform="translate(-21 -8) scale(0.95)">
          <g>
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(190 204) rotate(-34) scale(0.84)" />
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(302 206) rotate(32) scale(0.78)" />
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(222 194) rotate(-13) scale(1.04)" />
            <path d="M0 0C-34-6-38-56 0-90C38-56 34-6 0 0Z" fill={`url(#${cgId})`} transform="translate(262 192) rotate(9) scale(1.02)" />
            <path d="M-15 -34C-20 -54 -8 -76 0 -88" fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth="3.4" strokeLinecap="round" transform="translate(222 194) rotate(-13) scale(1.04)" />
            <path d="M-15 -34C-20 -54 -8 -76 0 -88" fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth="3.4" strokeLinecap="round" transform="translate(262 192) rotate(9) scale(1.02)" />
          </g>

          <path d="M66 484C64 384 84 300 124 232C148 190 188 166 234 166C286 166 326 192 338 236C342 252 342 270 338 288C336 306 328 324 316 336C332 384 352 436 362 484L368 570L40 570L66 484Z" fill={`url(#${bdId})`} />

          <g clipPath={`url(#${bcId})`}>
            <g mask={`url(#${mkId})`}>
              <path d="M7.0 530C7.0 577.1 23.5 606.0 40.0 606.0C56.5 606.0 73.0 577.1 73.0 530Z" fill={`url(#${scId})`} />
              <path d="M7.0 530C7.0 577.1 23.5 606.0 40.0 606.0C56.5 606.0 73.0 577.1 73.0 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M63.8 530C63.8 577.1 80.3 606.0 96.8 606.0C113.3 606.0 129.8 577.1 129.8 530Z" fill={`url(#${scId})`} />
              <path d="M63.8 530C63.8 577.1 80.3 606.0 96.8 606.0C113.3 606.0 129.8 577.1 129.8 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M120.5 530C120.5 577.1 137.0 606.0 153.5 606.0C170.0 606.0 186.5 577.1 186.5 530Z" fill={`url(#${scId})`} />
              <path d="M120.5 530C120.5 577.1 137.0 606.0 153.5 606.0C170.0 606.0 186.5 577.1 186.5 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M177.3 530C177.3 577.1 193.8 606.0 210.3 606.0C226.8 606.0 243.3 577.1 243.3 530Z" fill={`url(#${scId})`} />
              <path d="M177.3 530C177.3 577.1 193.8 606.0 210.3 606.0C226.8 606.0 243.3 577.1 243.3 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M234.0 530C234.0 577.1 250.5 606.0 267.0 606.0C283.5 606.0 300.0 577.1 300.0 530Z" fill={`url(#${scId})`} />
              <path d="M234.0 530C234.0 577.1 250.5 606.0 267.0 606.0C283.5 606.0 300.0 577.1 300.0 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M290.8 530C290.8 577.1 307.3 606.0 323.8 606.0C340.3 606.0 356.8 577.1 356.8 530Z" fill={`url(#${scId})`} />
              <path d="M290.8 530C290.8 577.1 307.3 606.0 323.8 606.0C340.3 606.0 356.8 577.1 356.8 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M347.6 530C347.6 577.1 364.1 606.0 380.6 606.0C397.1 606.0 413.6 577.1 413.6 530Z" fill={`url(#${scId})`} />
              <path d="M347.6 530C347.6 577.1 364.1 606.0 380.6 606.0C397.1 606.0 413.6 577.1 413.6 530" fill="none" stroke="#D2B577" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />

              <path d="M-17.7 474C-17.7 518.6 -2.2 546.0 13.3 546.0C28.8 546.0 44.3 518.6 44.3 474Z" fill={`url(#${scId})`} />
              <path d="M35.7 474C35.7 518.6 51.2 546.0 66.7 546.0C82.2 546.0 97.7 518.6 97.7 474Z" fill={`url(#${scId})`} />
              <path d="M89.0 474C89.0 518.6 104.5 546.0 120.0 546.0C135.5 546.0 151.0 518.6 151.0 474Z" fill={`url(#${scId})`} />
              <path d="M142.3 474C142.3 518.6 157.8 546.0 173.3 546.0C188.8 546.0 204.3 518.6 204.3 474Z" fill={`url(#${scId})`} />
              <path d="M195.6 474C195.6 518.6 211.1 546.0 226.6 546.0C242.1 546.0 257.6 518.6 257.6 474Z" fill={`url(#${scId})`} />
              <path d="M248.9 474C248.9 518.6 264.4 546.0 279.9 546.0C295.4 546.0 310.9 518.6 310.9 474Z" fill={`url(#${scId})`} />
              <path d="M302.3 474C302.3 518.6 317.8 546.0 333.3 546.0C348.8 546.0 364.3 518.6 364.3 474Z" fill={`url(#${scId})`} />
              <path d="M355.6 474C355.6 518.6 371.1 546.0 386.6 546.0C402.1 546.0 417.6 518.6 417.6 474Z" fill={`url(#${scId})`} />

              <path d="M11.0 420C11.0 462.2 25.5 488.0 40.0 488.0C54.5 488.0 69.0 462.2 69.0 420Z" fill={`url(#${scId})`} />
              <path d="M60.9 420C60.9 462.2 75.4 488.0 89.9 488.0C104.4 488.0 118.9 462.2 118.9 420Z" fill={`url(#${scId})`} />
              <path d="M110.8 420C110.8 462.2 125.3 488.0 139.8 488.0C154.3 488.0 168.8 462.2 168.8 420Z" fill={`url(#${scId})`} />
              <path d="M160.6 420C160.6 462.2 175.1 488.0 189.6 488.0C204.1 488.0 218.6 462.2 218.6 420Z" fill={`url(#${scId})`} />
              <path d="M210.5 420C210.5 462.2 225.0 488.0 239.5 488.0C254.0 488.0 268.5 462.2 268.5 420Z" fill={`url(#${scId})`} />
              <path d="M260.4 420C260.4 462.2 274.9 488.0 289.4 488.0C303.9 488.0 318.4 462.2 318.4 420Z" fill={`url(#${scId})`} />
              <path d="M310.3 420C310.3 462.2 324.8 488.0 339.3 488.0C353.8 488.0 368.3 462.2 368.3 420Z" fill={`url(#${scId})`} />
              <path d="M360.2 420C360.2 462.2 374.7 488.0 389.2 488.0C403.7 488.0 418.2 462.2 418.2 420Z" fill={`url(#${scId})`} />

              <path d="M-10.2 370C-10.2 409.7 3.3 434.0 16.8 434.0C30.3 434.0 43.8 409.7 43.8 370Z" fill={`url(#${scId})`} />
              <path d="M36.2 370C36.2 409.7 49.7 434.0 63.2 434.0C76.7 434.0 90.2 409.7 90.2 370Z" fill={`url(#${scId})`} />
              <path d="M82.7 370C82.7 409.7 96.2 434.0 109.7 434.0C123.2 434.0 136.7 409.7 136.7 370Z" fill={`url(#${scId})`} />
              <path d="M129.1 370C129.1 409.7 142.6 434.0 156.1 434.0C169.6 434.0 183.1 409.7 183.1 370Z" fill={`url(#${scId})`} />
              <path d="M175.5 370C175.5 409.7 189.0 434.0 202.5 434.0C216.0 434.0 229.5 409.7 229.5 370Z" fill={`url(#${scId})`} />
              <path d="M222.0 370C222.0 409.7 235.5 434.0 249.0 434.0C262.5 434.0 276.0 409.7 276.0 370Z" fill={`url(#${scId})`} />
              <path d="M268.4 370C268.4 409.7 281.9 434.0 295.4 434.0C308.9 434.0 322.4 409.7 322.4 370Z" fill={`url(#${scId})`} />
              <path d="M314.9 370C314.9 409.7 328.4 434.0 341.9 434.0C355.4 434.0 368.9 409.7 368.9 370Z" fill={`url(#${scId})`} />
              <path d="M361.3 370C361.3 409.7 374.8 434.0 388.3 434.0C401.8 434.0 415.3 409.7 415.3 370Z" fill={`url(#${scId})`} />
            </g>
            <path d="M66 484C64 384 84 300 124 232C132 218 142 206 154 196C126 262 112 340 120 430C102 456 82 472 66 484L50 570L120 570Z" fill={`url(#${shId})`} />
          </g>

          <path d="M66 484C64 384 84 300 124 232C148 190 188 166 234 166C286 166 326 192 338 236" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" opacity=".6" transform="translate(5 3)" />
          <circle cx="238" cy="286" r="30" fill={`url(#${blId})`} />
          <path d="M318 324C300 336 302 374 322 382C342 374 342 336 330 324Z" fill={`url(#${wtId})`} />
          <ellipse cx="318" cy="346" rx="3.4" ry="9" fill="#fff" opacity=".35" transform="rotate(10 318 346)" />
          <path d="M328 218C364 224 408 242 446 266C412 276 372 280 336 280Z" fill={`url(#${bkId})`} />
          <path d="M338 224C372 230 410 246 438 262" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3.6" strokeLinecap="round" />
          <ellipse cx="354" cy="240" rx="5.5" ry="2.8" fill="#A85F00" opacity=".7" transform="rotate(18 354 240)" />
          <path d="M338 288C372 288 408 286 430 282C412 298 376 308 340 308Z" fill={`url(#${bk2Id})`} />
          <g transform="translate(282 240)">
            {mood === 'sleeping' || mood === 'celebrating' ? (
              <path d={mood === 'sleeping' ? 'M-16 0Q0 18 16 0' : 'M-16 4Q0-16 16 4'} fill="none"
                stroke="#58350F" strokeWidth="6" strokeLinecap="round" />
            ) : (
              <>
                <circle r="22" fill="#E7CC98" opacity=".55" />
                <circle r="19" fill={`url(#${irId})`} stroke="#8A4B00" strokeOpacity=".55" strokeWidth="2" />
                <g className="auth-pg" transform={gaze === 'down' ? 'translate(3 5)' : undefined}>
                  <circle r="9.6" fill="#120A04" />
                  <circle cx="-5.5" cy="-6.5" r="5.4" fill="#fff" />
                  <circle cx="6" cy="6" r="2.4" fill="#fff" opacity=".8" />
                </g>
                {mood === 'worried' && <path d="M-22-26Q-6-40 17-30" fill="none" stroke="#744629" strokeWidth="5" strokeLinecap="round" />}
              </>
            )}
          </g>
          {wing !== 'down' && (
            <path d={wing === 'hide' ? 'M182 338Q193 269 255 230Q274 215 303 224Q290 272 257 308Q220 344 182 338Z' : 'M182 338Q209 276 260 250Q291 235 310 248Q278 303 242 322Q207 348 182 338Z'}
              fill={`url(#${scId})`} stroke="#D2B577" strokeWidth="3" />
          )}
        </g>
        <path d="M54.9 182.8A214 214 0 0 1 226.2 44.1" fill="none" stroke={`url(#${glId})`} strokeWidth="12" strokeLinecap="round" />
      </g>

      <circle cx="256" cy="256" r="225" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
      <circle cx="256" cy="256" r="244" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="12" />
      <path d="M475.3 363A244 244 0 1 1 475.3 149" fill="none" stroke="#3DDC84" strokeWidth="14" strokeLinecap="round" opacity=".55" filter={`url(#${b6Id})`} />
      <path d="M475.3 363A244 244 0 1 1 475.3 149" fill="none" stroke={`url(#${rgId})`} strokeWidth="14" strokeLinecap="round" />

      <path d="M431 227A40 40 0 0 1 431 267" stroke="#8CFFC0" strokeWidth="12" strokeLinecap="round" fill="none" opacity=".7" filter={`url(#${b6Id})`} />
      <path d="M462 209A76 76 0 0 1 462 285" stroke="#3DDC84" strokeWidth="12" strokeLinecap="round" fill="none" opacity=".7" filter={`url(#${b6Id})`} />
      <path d="M493 191A112 112 0 0 1 493 303" stroke="#FFB82E" strokeWidth="12" strokeLinecap="round" fill="none" opacity=".7" filter={`url(#${b6Id})`} />
      <path d="M431 227A40 40 0 0 1 431 267" stroke="#8CFFC0" strokeWidth="12" strokeLinecap="round" fill="none" opacity="1" />
      <path d="M462 209A76 76 0 0 1 462 285" stroke="#3DDC84" strokeWidth="12" strokeLinecap="round" fill="none" opacity="0.95" />
      <path d="M493 191A112 112 0 0 1 493 303" stroke="#FFB82E" strokeWidth="12" strokeLinecap="round" fill="none" opacity="0.9" />
    </svg>
  )
}

/**
 * PoultryPoint Official Wordmark Component
 */
export const PoultryWordmark: React.FC<{
  className?: string
  style?: React.CSSProperties
  themeMode?: 'light' | 'dark' | 'auto'
}> = ({ className = '', style, themeMode = 'auto' }) => {
  return (
    <span className={`pp-wordmark ${themeMode} ${className}`} style={style}>
      <span className="pp-wordmark-poultry">Poultry</span>
      <i className="pp-wordmark-point">Point</i>
    </span>
  )
}

/**
 * Combined Logo + Wordmark Brand Component
 */
export const PoultryBrand: React.FC<{
  size?: number | string
  className?: string
  style?: React.CSSProperties
  themeMode?: 'light' | 'dark' | 'auto'
}> = ({ size = 38, className = '', style, themeMode = 'auto' }) => {
  return (
    <div className={`pp-brand-lockup ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', ...style }}>
      <PoultryLogoIcon size={size} />
      <PoultryWordmark themeMode={themeMode} />
    </div>
  )
}
