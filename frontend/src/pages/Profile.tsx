import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

type Ad = {
  id: number
  title: string
  description: string
  price: string
  category: string
  owner_id: number
  owner_username: string
  is_active: boolean
  created_at?: string
}

export function Profile() {
  const { user } = useAuth()
  const [myAds, setMyAds] = useState<Ad[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    const load = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/ads', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
        if (!res.ok) throw new Error('Не удалось загрузить объявления')
        const all = (await res.json()) as Ad[]
        setMyAds(all.filter((a) => a.owner_id === user.id))
      } catch (err: any) {
        setError(err.message || 'Ошибка загрузки')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const handleDelete = async (id: number) => {
    if (!window.confirm('Удалить объявление?')) return
    const res = await fetch(`http://localhost:8000/api/ads/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    if (res.ok) {
      setMyAds((prev) => prev.filter((a) => a.id !== id))
    } else {
      alert('Не удалось удалить объявление')
    }
  }

  if (loading) return <div className="page">Загрузка…</div>
  if (!user) return <div className="page">Не авторизовано</div>

  return (
    <div className="page">
      <div className="page__header">
        <h1>Профиль</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      <div className="profile-card">
        <div className="profile__info">
          <p><strong>Имя:</strong> {user.username}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Статус:</strong> {user.is_active ? 'Активен' : 'Забанен'}</p>
          {user.is_admin && <p><strong>Роль:</strong> Администратор</p>}
        </div>
        <div className="profile__ads">
          <h2>Мои объявления ({myAds.length})</h2>
          {myAds.length === 0 ? (
            <p>У вас пока нет объявлений.</p>
          ) : (
            <ul className="ads-list">
              {myAds.map((a) => (
                <li key={a.id} className="ads-list__item">
                  <div className="ads-list__content">
                    <Link to={`/ads/${a.id}`}>{a.title}</Link>
                    <span className={`badge ${a.is_active ? 'badge--active' : 'badge--inactive'}`}>
                      {a.is_active ? 'Активно' : 'Скрыто'}
                    </span>
                  </div>
                  <div className="ads-list__actions">
                    <Link to={`/ads/${a.id}/edit`} className="btn btn--sm btn--outline">Редактировать</Link>
                    <button
                      className="btn btn--sm btn--danger"
                      onClick={() => handleDelete(a.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
