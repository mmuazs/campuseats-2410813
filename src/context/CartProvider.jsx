import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { CartContext } from './cart-context.js'
import { subscribeToFavourites, toggleFavouriteItem } from '../services/favourites.js'
import { isFavourite, toggleFavouriteId } from '../features.js'

export function CartProvider({ children }) {
  const { user } = useAuth()

  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [favourites, setFavourites] = useState([])
  // Week 11 step: hearts clicked but not on the server yet. In localStorage (one
  // key per user), so "Waiting to sync" is still there after an offline reload.
  const [waitingFavourites, setWaitingFavourites] = useLocalStorage(
    user ? `campuseats-fav-waiting-${user.uid}` : null,
    [],
  )

  useEffect(() => {
    if (!user) return
    const unsubscribe = subscribeToFavourites(
      user.uid,
      (items, pending) => {
        setFavourites(items)
        // Nothing queued any more: clear the labels (same array if already empty).
        if (!pending) setWaitingFavourites((prev) => (prev.length > 0 ? [] : prev))
      },
      (err) => console.error('Favourites:', err),
    )
    return () => {
      unsubscribe()
      setFavourites([])
    }
  }, [user, setWaitingFavourites])

  // The toggle reads the latest list through a ref, so the function itself
  // does not change every time a heart is clicked (keeps memo(MenuItemCard) useful).
  const favouritesRef = useRef(favourites)
  useEffect(() => {
    favouritesRef.current = favourites
  }, [favourites])

  // useCallback: the SAME function every render, so memo(MenuItemCard) can skip work.
  const addToCart = useCallback((item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line?.item?.id === item.id)
      if (existing) {
        return prev.map((line) =>
          line?.item?.id === item.id ? { ...line, qty: line.qty + 1 } : line
        )
      }
      return [...prev, { item, qty: 1 }]
    })
  }, [setCart])

  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line?.item?.id === itemId ? { ...line, qty: line.qty + delta } : line
        )
        .filter((line) => line.qty > 0)
    )
  }, [setCart])

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((line) => line?.item?.id !== itemId))
  }, [setCart])

  // TODO 1: clearCart with useCallback
  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  // Personal feature (digit 3): useCallback for the toggle.
  const toggleFavourite = useCallback((itemId) => {
    if (!user) return
    const wasFavourite = isFavourite(favouritesRef.current, itemId)
    setFavourites((prev) => toggleFavouriteId(prev, itemId)) // heart changes at once
    setWaitingFavourites((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]))
    // No await: offline the promise only resolves after the phone reconnects.
    toggleFavouriteItem(user.uid, itemId, wasFavourite)
      .catch((err) => console.error('Favourite not saved:', err))
  }, [user, setWaitingFavourites])

  // useMemo: a new value object only when the cart or favourites change.
  const value = useMemo(() => {
    // Optional chaining (?.) guards against old cart data in localStorage.
    const count = cart.reduce((sum, line) => sum + (line?.qty || 0), 0)
    const total = cart.reduce((sum, line) => sum + ((line?.item?.price || 0) * (line?.qty || 0)), 0)
    return {
      cart, count, total, favourites, waitingFavourites,
      addToCart, changeQty, removeFromCart, clearCart, toggleFavourite,
    }
  }, [cart, favourites, waitingFavourites, addToCart, changeQty, removeFromCart, clearCart, toggleFavourite])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
