import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

// One order per vendor in the cart, all in a single batch.
// Not async: it returns the commit promise, so the page decides whether to wait.
// Offline that promise only resolves after the phone reconnects.
export function placeOrders(user, cart, details) {
  const byVendor = new Map()
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }
  const batch = writeBatch(db)
  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, 'orders')) // new document, auto id
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: lines[0].item.vendorName,
      vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
      items: lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),
      total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
      status: 'Received',
      createdAt: serverTimestamp(),
    })
  }
  return batch.commit()
}

// Sorted here because where() + orderBy() on another field needs an index.
// A queued order has no server time yet, so it counts as "now" and goes on top.
function newestFirst(orders) {
  return orders.sort(
    (a, b) =>
      (b.createdAt?.toMillis?.() ?? Date.now()) -
      (a.createdAt?.toMillis?.() ?? Date.now()),
  )
}

// Listen to metadata too, so "Waiting to send" disappears by itself when the
// queued write reaches the server. fromCache = this copy is from the last visit.
function subscribeWhere(field, value, onData, onError) {
  const q = query(collection(db, 'orders'), where(field, '==', value))
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (s) =>
      onData(
        newestFirst(
          s.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            pending: d.metadata.hasPendingWrites, // TODO 3: still queued on the phone?
          })),
        ),
        s.metadata.fromCache,
      ),
    onError,
  )
}

export function subscribeToMyOrders(uid, onData, onError) {
  return subscribeWhere('studentUid', uid, onData, onError)
}

// Orders for the signed-in vendor's stall.
export function subscribeToVendorOrders(ownerUid, onData, onError) {
  return subscribeWhere('vendorOwnerUid', ownerUid, onData, onError)
}

// Vendor: change only the status (matches TODO 5 in firestore.rules).
export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, 'orders', orderId), { status })

// Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

// Delete: remove the whole document.
export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}