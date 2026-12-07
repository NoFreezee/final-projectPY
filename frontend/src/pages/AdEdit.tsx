import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

type Ad = {
  id: number
  title: string
  description: string
  price: string
  category: string
}

export function AdEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [ad, setAd] = useState<Ad | null>(null)
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const res = await fetch(`http://localhost:8000/api/ads/${id}`)
      if (!res.ok) {
        navigate('/')
        return
      }
      const data = await res.json()
      if (user && data.owner_id !== user.id && !user.is_admin) {
        navigate('/')
        return
      }
      setAd(data)
      setForm({
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category,
      })
      setLoading(false)
    }
    load()
  }, [id, user])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`http://localhost:8000/api/ads/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Ошибка при обновлении')
      navigate(`/ads/${id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="page">Загрузка…</div>
  if (!ad) return null

  return (
    <div className="page">
      <div className="page__header">
        <Link to={`/ads/${id}`} className="btn btn--outline">← Назад</Link>
        <h1>Редактировать объявление</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form__group">
          <label>Заголовок</label>
          <input name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="form__group">
          <label>Описание</label>
          <textarea name="description" value={form.description} onChange={handleChange} required rows={4} />
        </div>
        <div className="form__group">
          <label>Цена</label>
          <input name="price" type="text" value={form.price} onChange={handleChange} required />
        </div>
        <div className="form__group">
          <label>Категория</label>
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="Электроника">Электроника</option>
            <option value="Спорт">Спорт</option>
            <option value="Книги">Книги</option>
            <option value="Одежда">Одежда</option>
            <option value="Другое">Другое</option>
          </select>
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Сохраняем…' : 'Сохранить'}
        </button>
      </form>
    </div>
  )
}
