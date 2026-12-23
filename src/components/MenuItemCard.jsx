import { memo } from 'react'
import { Link, useLocation } from 'react-router'

// Props only (no cart context inside), so memo can skip this card when
// item, onAdd, isFavourite, isWaiting and onToggleFavourite have not changed.
// onToggleFavourite is undefined for a guest: the card shows a log-in link instead.
function MenuItemCard({ item, onAdd, isFavourite = false, isWaiting = false, onToggleFavourite }) {
  const location = useLocation()

  return (
    <article className="card menu-card">
      {item.photoUrl ? (
        <img className="photo" src={item.photoUrl} alt={item.name} />
      ) : (
        <div className="thumb" aria-hidden="true">{item.name.charAt(0)}</div>
      )}
      {onToggleFavourite ? (
        <button
          type="button"
          onClick={() => onToggleFavourite(item.id)}
          style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}
          aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={isFavourite}
        >
          {/* SVG files in public/icons, so Workbox precaches them (Week 10 step) */}
          <img src={isFavourite ? '/icons/heart-filled.svg' : '/icons/heart-outline.svg'} alt="" width="24" height="24" />
        </button>
      ) : (
        <Link
          to="/login"
          state={{ from: location.pathname }}
          style={{ float: 'right', fontSize: '0.85rem' }}
        >
          Log in to save favourites
        </Link>
      )}
      {/* Week 11 step: this heart is saved on the phone but not on the server yet */}
      {isWaiting && <p className="pending-badge">Waiting to sync</p>}
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <button className="btn" disabled={!item.available} onClick={() => onAdd(item)}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default memo(MenuItemCard) // re-render only when its props change
