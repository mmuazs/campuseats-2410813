# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
plain DOM code requires writing step-by-step instructions on how to build and update screen. React on the other hand, lets you describe what UI should look like based on current state.

2. Why must a component name start with a capital letter?
lowercase tag components are for html elements while capital letter tag is for custom tag

3. What does a fragment <>...</> do, and why not just use a <div>?
fragment group multiple elements without extra node.<div> add an unnecessary wrapper for HTML, which bloat DOM.

4. Name one benefit of splitting the UI into small components.
Modularity. The components can be reused multiple times. It is easier to maintain and test

## Week 6

1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.
When you click "Place order", handlePlaceOrder in CartPage runs with the checkout form details. It calls placeOrders in services/orders.js, which groups cart items by vendor and creates a Firestore writeBatch. For each vendor, it stages a new order document with status 'Received', customer details, item snapshots, total, and serverTimestamp(). After batch.commit() finishes writing to Firestore, clearCart() resets the cart and navigate('/orders') redirects the user to the orders page. On OrdersPage, the useMyOrders hook calls subscribeToMyOrders, which listens to Firestore using onSnapshot with where('studentUid', '==', uid). Once Firestore receives the new orders, onSnapshot detects the changes and automatically passes the updated orders list to the component. We never call setOrders manually because Firestore is our single source of truth; the real-time listener updates the screen automatically.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item's name and price instead of storing only IDs?
orders is a top-level collection so that both students and vendors can query it directly without digging into subcollections. Students can query their orders using studentUid, while vendors can query incoming orders using vendorId. Each order copies vendorName and the item names and prices instead of just storing IDs to keep an accurate historical snapshot. If a vendor changes a price or deletes an item later, past orders will still show the correct details and total that was originally paid. It also avoids having to make multiple extra database reads just to display a simple order list.

3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.
My personal feature (Favourite items) stores data in the Firestore document path favourites/{uid}, where uid is the user's ID. Inside this document, an items array stores the IDs of the favorited menu items using arrayUnion and arrayRemove. The document is created and updated using setDoc with { merge: true }. The line of code that reads this data live is in src/services/favourites.js:
`return onSnapshot(doc(db, 'favourites', uid), (snap) => { onData(snap.exists() ? snap.data().items || [] : []) }, onError)`
This function is called in CartProvider.jsx inside a useEffect so that the heart state stays synced in real time across different browser windows.

## Week 7

1. Copy one rule from your firestore.rules and explain it line by line: who is allowed, and which condition stops everyone else.
```
match /menu/{itemId} {
  allow read: if true;
  allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}
```
`match /menu/{itemId}` applies the rule to every item in a stall's menu subcollection. `allow read: if true` lets anyone, even a logged-out visitor, see the menu, because browsing food should be public. `allow write` covers create, update and delete. An admin can always write, otherwise the user must be signed in and `vendorOwner(vendorId)` (the `ownerUid` stored on the parent vendor document) must equal their own uid. That last condition is what stops students and other vendors: their uid does not match the stall's owner, so the write is denied.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

| Collection | Who can read | Who can write |
|---|---|---|
| users | The user themselves, or an admin | Create own profile as `student` only; update own profile but not the role; admin can change anything and delete |
| vendors | Anyone for approved stalls; the owner for their own stall; admin for all | Anyone signed in can apply (approved false, own uid); owner can edit but not `approved` or `ownerUid`; admin can approve and delete |
| menu | Everyone | Only the stall owner or an admin |
| orders | The student who placed it, the stall owner, or an admin | Student creates their own order as `Received`; vendor changes only `status`; student changes only `pickupTime` or cancels while still `Received` |
| favourites (my feature) | Only that user | Only that user |

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?
Hiding a button only changes what the page shows, it does not change what the browser is able to send. The Firebase config is inside the app bundle, so a student can open F12 and call `updateDoc` on `vendors/{id}/menu/{itemId}` directly. `RoleRoute` and the role checks in the Header only keep the UI tidy. What actually stops the change is firestore.rules, which Google checks on the server for every request. The menu write rule requires the stall's `ownerUid` to match the student's uid, so the request fails with permission-denied.


## Week 8

1. List your tests (at least 3). For each: what it checks, and what bug it would catch.
I have 17 tests in four files in `src/__tests__/`, and `npm test` shows all of them passing. `validation.test.js` checks `validateCheckout`: a complete order gives no errors, an empty form reports name, mahallah and pickup time, and a pickup at 23:15 is rejected. It would catch a bug like changing `'07:00'` to `'09:00'` or forgetting one of the checks, so a student could place an order the stall cannot serve. `MenuItemCard.test.jsx` is my component test: it checks the name and the price shown as `RM 7.50`, that clicking Add to cart calls `onAdd` with the item, that a sold out item has a disabled button, that the heart calls `onToggleFavourite` with the item id, and that a guest sees the log in link instead of the heart. These would catch a wrong price format, a click handler that passes the click event instead of the item, or a sold out item that can still be added. `ProtectedRoute.test.jsx` mocks `useAuth` so no real Firebase is needed, and checks that a guest is sent to the login page, a signed in user sees the page, and the loading state does not flash the login page. That catches a broken redirect that would let a guest open `/orders`. `features.test.js` tests my Favourite items feature: adding, removing, toggling twice gives back the same list, the original array is not changed, and a missing list counts as empty. That last one catches a crash for a new user who has no `favourites/{uid}` document yet.

2. Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix.
My live URL is https://campuseats-2410813.web.app. I installed the CLI with `npm install -g firebase-tools`, signed in with `firebase login`, and kept a `firebase.json` that uses `dist` as the public folder, rewrites every path to `/index.html`, and points to my `firestore.rules`. `.firebaserc` sets my project `campuseats-2410813` as the default. I added `"deploy": "npm run build && firebase deploy"` to package.json, so `npm run deploy` builds the app and uploads both the site and my rules in one step. The deploy went through without an error. The problem this setup is there to prevent is the 404 on refresh: the app is a single page app, so Hosting has no real file called `/orders`, and without the rewrite opening `/orders` or `/vendor/:id` directly would give a 404. The rewrite sends those paths to `index.html` and React Router shows the right page. I checked it by opening `/orders` directly in a new tab on the live site, and it loaded, and I also logged in and used the app on my phone.

3. One decision from Weeks 5–8 you would make differently now, and why.
I would not keep favourites inside the cart context and read them directly in `MenuItemCard`. In Week 7 every card called `useCart()` to get `favourites` and `toggleFavourite`, so any change to the context, even adding one item to the cart, re-rendered every card on the page. The Profiler showed this in Week 8: all the `MenuItemCard` bars lit up for a single Add to cart click. `memo` could not help, because a component that reads a context re-renders whenever that context changes, no matter what its props are. In Week 8 I changed the card to take `isFavourite` and `onToggleFavourite` as props, made the toggle a `useCallback` and moved the logic into a pure function in `features.js`, and after that the cards no longer re-render. If I started again I would design the card to get everything through props from the start, or give favourites their own small context. It would also have made the card easier to test, because the test would not need any providers.
