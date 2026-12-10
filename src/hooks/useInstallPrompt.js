import { useEffect, useState } from 'react'

// Chrome/Edge/Android fire 'beforeinstallprompt' when the app can be installed
// (manifest + icons + service worker). We keep the event and show our own
// "Install app" button instead of the browser's mini-infobar.
export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)
  const [installed, setInstalled] = useState(
    () => window.matchMedia?.('(display-mode: standalone)').matches ?? false,
  )

  useEffect(() => {
    function handleBeforeInstall(event) {
      event.preventDefault() // stop the default mini-infobar; we show a button
      setPromptEvent(event)
    }
    function handleInstalled() {
      setPromptEvent(null)
      setInstalled(true)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  async function install() {
    if (!promptEvent) return null
    promptEvent.prompt()
    const { outcome } = await promptEvent.userChoice // 'accepted' or 'dismissed'
    setPromptEvent(null) // each event can prompt only once
    return outcome
  }

  return { canInstall: Boolean(promptEvent) && !installed, install }
}
