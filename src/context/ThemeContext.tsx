import { useState, useEffect, useCallback } from 'react'
import { ThemeContext } from './themeContextDef'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('poultrypoint_theme')
      if (saved) return saved === 'dark'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  // Synchronize document theme dataset
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const mode = isDarkMode ? 'dark' : 'light'
      document.documentElement.dataset.theme = mode
      localStorage.setItem('poultrypoint_theme', mode)
    }
  }, [isDarkMode])

  const toggleTheme = useCallback((event?: React.MouseEvent) => {
    // Check if View Transitions API is supported and motion is allowed
    const hasViewTransition =
      typeof document !== 'undefined' && 'startViewTransition' in document
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!hasViewTransition || prefersReducedMotion) {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.add('theme-transitioning')
        setIsDarkMode((prev) => !prev)
        window.setTimeout(() => {
          document.documentElement.classList.remove('theme-transitioning')
        }, 450)
      } else {
        setIsDarkMode((prev) => !prev)
      }
      return
    }

    // Origin coordinates of the ripple effect (from the click event or screen center)
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    if (event && event.clientX !== undefined && event.clientY !== undefined) {
      x = event.clientX
      y = event.clientY
    }

    // Calculate maximum radius to cover the entire screen from (x, y)
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    // Start view transition with circular ripple animation
    const transition = document.startViewTransition(() => {
      setIsDarkMode((prev) => !prev)
    })

    transition.ready.then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`,
      ]

      document.documentElement.animate(
        {
          clipPath,
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      )
    })
  }, [])

  return (
    <ThemeContext.Provider value={{ isDarkMode, setDarkMode: setIsDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
