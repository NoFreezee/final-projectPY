import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

type UserRow = {
  id: number
  username: string
  email: string
  is_active: boolean
  is_admin: boolean
}

type AdRow = {
  id: number
  title: string
  owner_username: string
  is_active: boolean
}

export function AdminPanel() {
  const { user } = useAuth()
  if (!user || !user.is_admin) {
    return <div className="page">Доступ запрещен</div>
  }

  const [users, setUsers] = useState<UserRow[]>([])
  const [ads, setAds] = useState<AdRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUsers = async () => {
      const res = await fetch('http://localhost:8000/api/users', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      setUsers(await res.json())
    }
    const loadAds = async () => {
      const res = await fetch('http://localhost:8000/api/ads', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      const all = await res.json()
      setAds(all.map((a: any) => ({ id: a.id, title: a.title, owner_username: a.owner_username, is_active: a.is_active })))
    }
    loadUsers()
    loadAds().then(() => setLoading(false))
  }, [])

  const toggleUserBan = async (id: number, currentActive: boolean) => {
    await fetch(`http://localhost:8000/api/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ is_active: !currentActive }),
    })
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, is_active: !currentActive } : u)))
  }

  const toggleAdStatus = async (id: number, currentActive: boolean) => {
    await fetch(`http://localhost:8000/api/admin/ads/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ is_active: !currentActive }),
    })
    setAds((prev) => prev.map((a) => (a.id === id ? { ...a, is_active: !currentActive } : a)))
  }

  if (loading) return <div className="page">Загрузка…</div>

  return (
    <div className="page admin-page">
      <div className="page__header">
        <h1>Админ-панель</h1>
        <p>Управление пользователями и объявлениями</p>
      </div>
      <div className="admin-grid">
        <div className="admin-card">
          <h2>Пользователи ({users.length})</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Email</th>
                <th>Роль</th>
                <th>Статус</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.is_admin ? 'Админ' : 'Пользователь'}</td>
                  <td>{u.is_active ? 'Активен' : 'Забанен'}</td>
                  <td>
                    <button
                      className="btn btn--sm"
                      onClick={() => toggleUserBan(u.id, u.is_active)}
                    >
                      {u.is_active ? 'Забанить' : 'Разбанить'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="admin-card">
          <h2>Все объявления ({ads.length})</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Заголовок</th>
                <th>Автор</th>
                <th>Статус</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {ads.map((a) => (
                <tr key={a.id}>
                  <td>{a.title}</td>
                  <td>{a.owner_username}</td>
                  <td>{a.is_active ? 'Активно' : 'Скрыто'}</td>
                  <td>
                    <button
                      className="btn btn--sm"
                      onClick={() => toggleAdStatus(a.id, a.is_active)}
                    >
                      {a.is_active ? 'Скрыть' : 'Показать'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
