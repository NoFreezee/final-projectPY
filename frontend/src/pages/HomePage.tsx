import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { AdCard } from '../components/AdCard'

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

export function HomePage() {
  const [ads, setAds] = useState<Ad[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    const load = async () => {
      const res = await fetch('http://localhost:8000/api/ads')
      const data = await res.json()
      setAds(data)
      setLoading(false)
    }
    load()

    const ws = new WebSocket('ws://localhost:8000/ws/ads')
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.type === 'ad_created' && msg.ad) {
        setAds((prev) => [msg.ad, ...prev.filter((a) => a.id !== msg.ad.id)])
      } else if (msg.type === 'ad_updated' && msg.ad) {
        setAds((prev) => prev.map((a) => (a.id === msg.ad.id ? msg.ad : a)))
      } else if (msg.type === 'ad_deleted' && msg.ad_id) {
        setAds((prev) => prev.filter((a) => a.id !== msg.ad_id))
      }
    }
    return () => ws.close()
  }, [])

  const handleDelete = async (id: number) => {
    if (!user) return
    const res = await fetch(`http://localhost:8000/api/ads/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    if (res.ok) {
      setAds((prev) => prev.filter((a) => a.id !== id))
    }
  }

  if (loading) return <div className="page">Загрузка...</div>

  return (
    <div className="page home-page">
      <div className="page__header">
        <h1>Доска объявлений</h1>
        <p>Обновления в реальном времени — новые объявления появляются мгновенно</p>
      </div>
      <div className="ads-grid">
        {ads.length === 0 ? (
          <p className="empty">Объявлений пока нет. Будьте первым!</p>
        ) : (
          ads.map((ad) => (
            <AdCard key={ad.id} ad={ad} onDelete={ad.owner_id === user?.id ? handleDelete : undefined} />
          ))
        )}
      </div>
    </div>
  )
}
