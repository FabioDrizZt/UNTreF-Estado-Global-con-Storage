import useStorage from '../hook/useStorage'
import { ThemeContext } from './ThemeContext'

export default function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useStorage('theme', false)

  const toggleDarkTheme = () => {
    setIsDark(!isDark)
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleDarkTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

