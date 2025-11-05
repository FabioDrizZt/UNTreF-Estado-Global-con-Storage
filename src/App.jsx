import './App.css'
import Cart from './components/Cart'
import ProductList from './components/ProductList'
import { useTheme } from './hook/useTheme'

export default function App() {
  const { isDark, toggleDarkTheme } = useTheme()

  return (
    <div className={`app-container ${isDark ? 'dark-mode' : ''}`}>
      <header className="app-header">
        <div className="app-header-content">
          <h1 className="app-title">
            🛒 Mercado UNTreF
          </h1>
          <button
            className="theme-toggle"
            onClick={toggleDarkTheme}
          >
            {isDark ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
          </button>
        </div>
      </header>

      <main className="main-content">
        <ProductList />
        <hr className="divider" />
        <Cart />
      </main>
    </div>
  )
}
