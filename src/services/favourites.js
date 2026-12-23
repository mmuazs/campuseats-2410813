import { doc, onSnapshot, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '../firebase.js'

// Week 11: includeMetadataChanges runs this again when a queued change reaches
// the server, so the page knows when nothing is waiting any more.
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'favourites', uid),
    { includeMetadataChanges: true },
    (snap) => {
      onData(snap.exists() ? snap.data().items || [] : [], snap.metadata.hasPendingWrites)
    },
    onError,
  )
}

export function toggleFavouriteItem(uid, itemId, isFav) {
  return setDoc(
    doc(db, 'favourites', uid),
    { items: isFav ? arrayRemove(itemId) : arrayUnion(itemId) },
    { merge: true },
  )
}
