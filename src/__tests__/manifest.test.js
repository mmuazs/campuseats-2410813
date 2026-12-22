import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { manifest } from '../../vite.config.js'

// The web app manifest is what makes CampusEats installable.
// Week 10: it now lives in vite.config.js (vite-plugin-pwa builds the file).

describe('web app manifest', () => {
  it('has the fields the browser needs to offer install', () => {
    expect(manifest.name).toBe('CampusEats')
    expect(manifest.start_url).toBe('/')
    expect(manifest.display).toBe('standalone')
  })

  it('has 192 and 512 icons, one of them maskable, and every icon file exists', () => {
    const sizes = manifest.icons.map((icon) => icon.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons) expect(existsSync(`public${icon.src}`)).toBe(true)
  })

  // Personal feature (matric digit 3): Favourite items, Week 9 step.
  it('has a "My favourites" shortcut that opens /favourites', () => {
    const shortcut = manifest.shortcuts.find((s) => s.url === '/favourites')
    expect(shortcut?.name).toBe('My favourites')
    expect(existsSync(`public${shortcut.icons[0].src}`)).toBe(true)
  })
})
