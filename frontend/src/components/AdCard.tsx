import { Link } from 'react-router-dom'

type Ad = {
  id: number
  title: string
  description: string
  price: string
  category: string
  owner_username: string
  is_active: boolean
  created_at?: string
}

export function AdCard({ ad, onDelete }: { ad: Ad; onDelete?: (id: number) => void }) {
  return (
    <article className="ad-card">
      <div className="ad-card__header">
        <Link to={`/ads/${ad.id}`} className="ad-card__title">{ad.title}</Link>
        <span className={`ad-card__badge ${ad.is_active ? 'ad-card__badge--active' : 'ad-card__badge--inactive'}`}>
          {ad.is_active ? 'Активно' : 'Скрыто'}
        </span>
      </div>
      <p className="ad-card__description">{ad.description}</p>
      <div className="ad-card__meta">
        <span className="ad-card__price">{ad.price}</span>
        <span className="ad-card__category">{ad.category}</span>
        <span className="ad-card__author">@{ad.owner_username}</span>
      </div>
      {onDelete && (
        <button
          className="ad-card__delete"
          onClick={() => onDelete(ad.id)}
        >
          Удалить
        </button>
      )}
    </article>
  )
}
