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
| Firestore and Auth | Not the worker | (Week 11) | Menus and orders change all the time, and Firestore has its own offline cache |
| Favourites: heart icons (`public/icons/heart-*.svg`) | Precache | Precache | They are my own files in public/, so they are saved on install and show offline |
| Favourites: which items I saved (`favourites/{uid}`) | Not the worker | Firestore's own cache (Week 11) | This is each user's data, not a file, so it is Firestore's job |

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