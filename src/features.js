// Personal feature (matric digit 3): Favourite items.
// Pure functions only: no React, no Firebase, so they are easy to test.

// Is this item in the favourites list? Safe when the list is missing.
export function isFavourite(favourites, itemId) {
  return Array.isArray(favourites) && favourites.includes(itemId)
}

// Returns a NEW list with itemId added (if missing) or removed (if present).
// The input array is never changed.
export function toggleFavouriteId(favourites, itemId) {
  const list = Array.isArray(favourites) ? favourites : []
  return isFavourite(list, itemId)
    ? list.filter((id) => id !== itemId)
    : [...list, itemId]
}
