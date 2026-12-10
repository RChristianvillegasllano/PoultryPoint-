import type { CSSProperties } from 'react'

type ThemeMode = 'light' | 'dark' | 'auto'

interface PoultryLogoProps {
  size?: number | string
  className?: string
  style?: CSSProperties
  themeMode?: ThemeMode
}

export function PoultryLogoIcon({
  size = 40, className = '', style, themeMode = 'auto',
}: PoultryLogoProps) {
  return (
    <svg
      viewBox="0 0 256 256"
      width={size}
      height={size}
      className={`pp-logo ${themeMode} ${className}`}
      style={style}
      aria-hidden="true"
    >
      <path d="M34 224V102l94-72 94 72v122Z" fill="none" stroke="var(--pp-forest)" strokeWidth="13" strokeLinejoin="round" />
      <path
        transform="translate(10 13) scale(.88)"
        fill="var(--pp-forest)"
        fillRule="evenodd"
        d="M62 113c17 12 32 16 48 13 12-2 17-9 20-20 3-13 11-22 21-26V66c9 0 15 4 18 11 11 0 20 6 25 16l15 9-15 9c-4 33-23 53-57 57-37 4-65-15-75-55Zm112-17a5 5 0 1 0 10 0 5 5 0 0 0-10 0Zm-82 43c15 14 35 18 53 11 6-2 12-6 16-11-11 4-23 6-34 6-12 0-24-2-35-6Z"
      />
      <path d="M50 196h45l11-10 12 15 15-24 15 19h58" fill="none" stroke="var(--pp-copper)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PoultryWordmark({ className = '', style, themeMode = 'auto' }: {
  className?: string
  style?: CSSProperties
  themeMode?: ThemeMode
}) {
  return <span className={`pp-wordmark ${themeMode} ${className}`} style={style}>PoultryPoint</span>
}
