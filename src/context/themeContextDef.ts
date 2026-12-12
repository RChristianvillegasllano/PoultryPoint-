import { createContext } from 'react'

export interface ThemeContextType {
  isDarkMode: boolean
  setDarkMode: (enabled: boolean) => void
  toggleTheme: (event?: React.MouseEvent) => void
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

