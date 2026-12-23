import { useState, useEffect, useMemo } from 'react'
import { useCart } from '../hooks/useCart.js'
import { useVendors } from '../hooks/useVendors.js'
import { subscribeToAllMenuItems } from '../services/vendors.js'
import MenuItemCard from '../components/MenuItemCard.jsx'
import { isFavourite } from '../features.js'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function FavouritesPage() {
  const { favourites, waitingFavourites, addToCart, toggleFavourite } = useCart()
  const { vendors, loading: vendorsLoading, error: vendorsError, reload } = useVendors()
  const [menuItems, setMenuItems] = useState([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState(null)

  useEffect(() => {
    const unsubscribe = subscribeToAllMenuItems(
      (items) => {
        setMenuItems(items)
        setMenuLoading(false)
      },
      (err) => {
        setMenuError(err.message)
        setMenuLoading(false)
      },
    )
    return unsubscribe
  }, [])

  // useMemo: rebuild the list only when menus, vendors or favourites change,
  // not on every cart change, so memo(MenuItemCard) can skip unchanged cards.
  const favouriteItems = useMemo(() => {
    return menuItems
      .filter((item) => isFavourite(favourites, item.id))
      .map((item) => ({
        ...item,
        vendorName: vendors.find((v) => v.id === item.vendorId)?.name || '',
      }))
  }, [menuItems, vendors, favourites])

  if (vendorsLoading || menuLoading) return <Loading />
  if (vendorsError || menuError) return <ErrorMessage message={vendorsError || menuError} onRetry={reload} />

  if (favouriteItems.length === 0) {
    return (
      <section>
        <h2 className="section-title">My Favourites</h2>
        <p className="muted">You haven't added any favourites yet.</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My Favourites</h2>
      <div className="grid">
        {favouriteItems.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={addToCart}
            isFavourite
            isWaiting={waitingFavourites.includes(item.id)}
            onToggleFavourite={toggleFavourite}
          />
        ))}
      </div>
    </section>
  )
}

export default FavouritesPage

