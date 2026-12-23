# CampusEats (2410813)

**Live URL:** https://campuseats-2410813.web.app

Personal feature (matric digit 3): Favourite items.

## Offline behaviour

Week 10: Workbox generates `dist/sw.js` and the manifest from `vite.config.js` (vite-plugin-pwa). It replaces the hand-written worker from Week 9.

| Request | Handled by | Strategy | Why |
|---|---|---|---|
| App shell (HTML, JS, CSS) | Precache | Precache | Opens instantly, offline |
| Page URLs (/, /vendor/:id) | navigateFallback | index.html | Every page is the same index.html. React Router reads the URL and shows the right one |
| /__/auth/ (Google sign-in) | Denylist | Network only | This page belongs to Firebase. If the worker answered with index.html, Google sign-in would break |
| Menu photos (links) | menu-images | CacheFirst (60 photos, 30 days) | A photo rarely changes, so loading the saved copy is faster and uses less mobile data |
| Vendors, menus and orders | Firestore | Local cache in IndexedDB; writes made offline are queued | Firestore sends live data, which the service worker cannot replay |
| Log in and register | Not the worker | Network only, disabled offline | Firebase has to check the account online |
| Favourites: heart icons (`public/icons/heart-*.svg`) | Precache | Precache | They are my own files in public/, so they are saved on install and show offline |
| Favourites: which items I saved (`favourites/{uid}`) | Firestore | Local cache; changes are queued | The heart changes at once and shows "Waiting to sync" until the server has it |

## Offline checklist

Test with `npm run build`, `npm run preview` and DevTools > Network > Offline.

- [ ] Visit home and one vendor online, go offline, reload: menus show
- [ ] Place an order offline: the cart empties and "Waiting to send" shows
- [ ] Reconnect: the label disappears and the order is in the Firestore console
- [ ] Offline, Log in and Register are disabled with a message
- [ ] Vendor adds a menu item offline: it syncs when back online
- [ ] Favourite an item offline: "Waiting to sync" shows, then disappears after reconnecting

## Week 9: Progressive Web App

- Installable: web app manifest (in `vite.config.js` since Week 10) with icons in `public/icons/` and two shortcuts (My orders, My favourites).
- Offline app shell: hand-written service worker (see tag `week-9`), replaced by Workbox in Week 10.
- Test it with `npm run build` then `npm run preview` (http://localhost:4173), not `npm run dev`.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


2–3 from 2414517 and 2417175.

Firebase project ID: campuseats-2410813