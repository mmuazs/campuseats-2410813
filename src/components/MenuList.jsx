import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { isFavourite } from '../features.js'

function MenuList({ items }) {
  const { addToCart, favourites, toggleFavourite } = useCart()
  const { user } = useAuth()

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          onAdd={addToCart}
          isFavourite={isFavourite(favourites, item.id)}
          onToggleFavourite={user ? toggleFavourite : undefined}
        />
      ))}
    </div>
  )
}

export default MenuList
