import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function Navbar() {
  const { user, logout, isAuthenticated, isAdmin } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="navbar">
      <div className="navbar__content">
        <Link to="/" className="navbar__brand">Доска объявлений</Link>
        <div className="navbar__links">
          <Link to="/" className="navbar__link">Лента</Link>
          {isAuthenticated && (
            <>
              <Link to="/ads/create" className="navbar__link">Создать объявление</Link>
              <Link to="/profile" className="navbar__link">Профиль</Link>
              {isAdmin && (
                <Link to="/admin" className="navbar__link navbar__link--admin">Админ-панель</Link>
              )}
              <button
                className="navbar__btn navbar__btn--logout"
                onClick={() => { logout(); navigate('/login') }}
              >
                Выход ({user?.username})
              </button>
            </>
          )}
          {!isAuthenticated && (
            <>
              <Link to="/login" className="navbar__link">Вход</Link>
              <Link to="/register" className="navbar__link">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
