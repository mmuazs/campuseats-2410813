import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { isFavourite } from '../features.js'

function MenuList({ items }) {
  const { addToCart, favourites, waitingFavourites, toggleFavourite } = useCart()
  const { user } = useAuth()
  const online = useOnlineStatus()

  if (items.length === 0) {
    return (
      <p className="muted">
        {online
          ? 'No items on this menu yet.'
          : 'This menu is not saved on your phone. Connect once to download it.'}
      </p>
    )
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          onAdd={addToCart}
          isFavourite={isFavourite(favourites, item.id)}
          isWaiting={waitingFavourites.includes(item.id)}
          onToggleFavourite={user ? toggleFavourite : undefined}
        />
      ))}
    </div>
  )
}

export default MenuList
