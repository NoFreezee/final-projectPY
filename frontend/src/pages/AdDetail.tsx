import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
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

export function AdDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const res = await fetch(`http://localhost:8000/api/ads/${id}`)
      if (!res.ok) {
        setError('Объявление не найдено')
        setLoading(false)
        return
      }
      setAd(await res.json())
      setLoading(false)
    }
    load()
  }, [id])

  const handleDelete = async () => {
    if (!ad || !user) return
    if (ad.owner_id !== user.id && !user.is_admin) {
      setError('Недостаточно прав')
      return
    }
    const res = await fetch(`http://localhost:8000/api/ads/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    if (res.ok) navigate('/')
  }

  const canEdit = ad && user && (ad.owner_id === user.id || user.is_admin)

  if (loading) return <div className="page">Загрузка…</div>
  if (!ad) return <div className="page">{error || 'Объявление не найдено'}</div>

  return (
    <div className="page">
      <div className="page__header">
        <Link to="/" className="btn btn--outline">← Назад</Link>
        <h1>{ad.title}</h1>
      </div>
      <div className="ad-detail">
        <div className="ad-detail__content">
          <p className="ad-detail__description">{ad.description}</p>
          <div className="ad-detail__meta">
            <span className="ad-detail__price">{ad.price}</span>
            <span className="ad-detail__category">{ad.category}</span>
            <span className="ad-detail__author">Автор: @{ad.owner_username}</span>
            <span className="ad-detail__status">{ad.is_active ? 'Активно' : 'Скрыто'}</span>
          </div>
        </div>
        <div className="ad-detail__actions">
          {canEdit && (
            <Link to={`/ads/${id}/edit`} className="btn btn--primary">Редактировать</Link>
          )}
          {canEdit && (
            <button className="btn btn--danger" onClick={handleDelete}>Удалить</button>
          )}
        </div>
      </div>
    </div>
  )
}
