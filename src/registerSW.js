// Register the hand-written service worker in public/sw.js.
// Production build only: in `npm run dev` a cache-first worker would keep
// serving old code while you edit. Test it with `npm run build` + `npm run preview`.
export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return

  // Wait for 'load' so registering (and the install downloads) does not slow
  // down the first paint of the page.
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => console.log('Service worker registered, scope:', reg.scope))
      .catch((err) => console.error('Service worker registration failed:', err))
  })
}
