# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s):
- None

## Week 2
- Tool(s):
- None

## Week 3
- Tool(s): Gemini
- What I asked: I asked for help debugging a `ReferenceError` for my vendors array, transitioning from importing a local file to fetching a JSON file from the `public` folder, and implementing the Week 3 lab requirements (cart state, form validation, and my Digit 3 Favourites feature).
- What I kept or changed: I kept the logic for `useEffect` fetching, the `AbortController`, and the `CheckoutForm` validation rules. I had to change and provide my own `MenuList` and `MenuItemCard` component code because the AI didn't know my exact layout, so I guided it to adapt the Favourites feature into my existing file structure.
- One thing the AI got wrong and how I fixed it: When I first moved `vendors.json` to the public folder, the AI initially told me to use an `import` statement. This caused a Vite `import-analysis` error. I fixed it by prompting the AI with the exact error message, which led to replacing the `import` with a `useEffect` fetch call. The AI also guessed my `MenuItemCard` structure incorrectly, which I fixed by providing my actual component code so it could integrate the Favourites button properly.

## Week 4
- Tool(s): Gemini
- What I asked for:Explanations on how `CartProvider` shares state, help writing `useLocalStorage` with a `try/catch` block, and logic for integrating my Matric 3 "Favourites" feature.
- What I kept, changed or rejected, and why: I kept the `useLocalStorage` hook for safe JSON parsing. I rejected the AI's `App.jsx` code and typed the `<BrowserRouter>` and `<Routes>` setup myself to ensure I understood how `Layout` and `Outlet` work. For Favourites, I used the AI's context logic but built the `/favourites` UI and toggle button completely on my own.
- One thing the AI got wrong and how I fixed it: The AI's new Context code crashed my app because it expected a nested cart format (`{ item, qty }`), clashing with my old Week 3 `localStorage` data. I fixed this by manually clearing my browser's local storage in DevTools, and then I independently added optional chaining (`?.`) to `CartProvider` to prevent similar crashes in the future.

## Week 5
- Tool(s):
- None

## Week 6
- Tool(s):
- None

## Week 7
- Tool(s): Claude
- What I asked for: After finishing the Week 7 lab code myself, I asked Claude to check my project against the lab sheet. It pointed out that VendorPage.jsx was not carrying `vendorOwnerUid` onto menu items (so orders to my own shop were denied by my TODO 4 rule) and that firestore.rules had no rule for my Digit 3 Favourites feature. I also used it to draft my Week 7 reflection answers and the steps for the Rules Playground screenshot.
- What I kept, changed or rejected, and why: I kept the one-line `vendorOwnerUid` fix and the `favourites/{uid}` rule (`allow read, write: if isUser(uid)`), because it reuses my existing `isUser()` helper. I reviewed the reflection draft against my own rules file and edited it so it matches my code.
- One thing the AI got wrong and how I fixed it: The code fix alone did not make ordering work, because items already in my cart (saved in localStorage) were added before the fix and still had no `vendorOwnerUid`. I emptied the cart and added the items again, then the order was accepted and showed on the vendor dashboard.

## Week 8
- Tool(s): Claude
- What I asked for: I asked Claude to work through the Week 8 lab sheet on my repo. It added memo to MenuItemCard (moving the favourite state into props so memo can work), useCallback/useMemo in CartProvider (TODO 1), React.lazy for the dashboard, admin and seed pages with Suspense in Layout, src/validation.js used by CheckoutForm, the Vitest setup and tests (TODO 2, TODO 3, ProtectedRoute), firebase.json/.firebaserc, and my digit 3 feature step: toggleFavouriteId in src/features.js with tests. I also asked it for step by step instructions for the Profiler and M2 screenshots, and to draft my Week 8 reflection answers from my code and what I told it about my deployment.

- What I kept, changed or rejected, and why: I kept the code as it was, because it passed my checks: I ran `npm test` (17 tests passing), `npm run build` (separate DashboardPage and AdminPage files), deployed with `npm run deploy`, and compared the Profiler before and after (the menu cards stopped re-rendering). I read the reflection draft against my own code and test results before committing it.

- One thing the AI got wrong and how I fixed it: Claude's edits changed the line endings of four files (package.json, README.md, vite.config.js, MenuList.jsx) from Windows CRLF to LF, so `git diff` showed the whole file as changed even though only a few lines were different. It noticed the oversized diff, converted those files back to CRLF, and after that the diff only showed the real changes.

## Week 9
- Tool(s): Claude
- What I asked for: I asked Claude to complete Part B of the Week 9 lab sheet to turn CampusEats into an installable web app (PWA). It generated the required app icons (since I did not have the iTa'LeeM files locally), set up the web app manifest with shortcuts for Orders and My Favourites (including a custom heart icon and test), updated index.html, adjusted the mobile header layout, wrote the service worker (sw.js) for offline caching, added the install prompt hook and button, and configured Firebase caching headers.

- What I kept, changed or rejected, and why: I kept the hand-written service worker instead of using an automated plugin so I could understand every line before switching to Workbox in Week 10. I also kept the logic that hides the Install button when the app is already running in standalone mode. Because Claude's environment could not run Vite, it only checked the code style and manifest; I ran the tests, build, preview, browser DevTools checks, offline tests, and phone install test myself before tagging the release.

- One thing the AI got wrong and how I fixed it: The first version of the icon script used the wrong scale, so the bowl was drawn far bigger than the canvas and the PNGs came out as plain green squares. It was caught by sampling the pixels of the generated icons, the scale was fixed and the icons regenerated before anything was committed.

## Week 10
- Tool(s): Claude
- What I asked for: Part B of the Week 10 lab on my repo: the switch from my hand-written service worker to vite-plugin-pwa, the update prompt, menu photos on the cards, SVG heart icons for my Favourites feature, and the README offline table. It also tested offline loading and the update prompt in a browser.

- What I kept, changed or rejected, and why: I kept the CacheFirst rule because menu photos rarely change, and the `/__/` denylist because Google sign-in has to reach Firebase. I kept my Week 9 manifest name and shortcuts instead of the ones in the lab sheet.

- One thing the AI got wrong and how I fixed it: The first version of the update prompt had Reload and Close stretched to full width, because my `.btn` class sets `width: 100%`. A screenshot showed it, and Claude added one CSS line for buttons inside `.reload-prompt`.

## Week 11
- Tool(s): Claude
- What I asked for: Part B of the Week 11 lab on my repo: Firestore offline persistence, the offline banner, orders and menu items that queue offline, a "Waiting to sync" label for my Favourites feature, the banner test and the README checklist. It also tested the offline pages in a browser with a test account.

- What I kept, changed or rejected, and why: I kept waiting for the order when online, so errors can still be shown, and not waiting when offline, because that promise only finishes after reconnecting. The ids of waiting favourites are kept in localStorage, so the label is still there after an offline reload.

- One thing the AI got wrong and how I fixed it: Claude skipped the lab sheet's banner CSS because my stylesheet already had an `.offline-banner` rule. That left a gap between the header and the banner. It showed in a screenshot, and Claude added `margin: 0`.
