import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function AdCreate() {
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('http://localhost:8000/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Ошибка при создании')
      navigate('/')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    navigate('/login')
    return null
  }

  return (
    <div className="page">
      <div className="page__header">
        <h1>Создать объявление</h1>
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
            <option value="">Выберите категорию</option>
            <option value="Электроника">Электроника</option>
            <option value="Спорт">Спорт</option>
            <option value="Книги">Книги</option>
            <option value="Одежда">Одежда</option>
            <option value="Другое">Другое</option>
          </select>
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Создаём…' : 'Опубликовать'}
        </button>
      </form>
    </div>
  )
}
