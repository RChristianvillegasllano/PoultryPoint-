import { createContext } from 'react'

export interface ThemeContextType {
  isDarkMode: boolean
  toggleTheme: (event?: React.MouseEvent) => void
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

