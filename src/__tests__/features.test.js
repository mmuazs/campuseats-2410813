import { describe, it, expect } from 'vitest'
import { isFavourite, toggleFavouriteId } from '../features.js'

// Personal feature (matric digit 3): Favourite items.
describe('toggleFavouriteId', () => {
  it('adds an item that is not yet a favourite', () => {
    expect(toggleFavouriteId(['a1'], 'b2')).toEqual(['a1', 'b2'])
  })

  it('removes an item that is already a favourite', () => {
    expect(toggleFavouriteId(['a1', 'b2'], 'a1')).toEqual(['b2'])
  })

  it('toggling twice gives back the original list (edge case)', () => {
    const start = ['a1']
    expect(toggleFavouriteId(toggleFavouriteId(start, 'b2'), 'b2')).toEqual(start)
  })

  it('does not change the input array', () => {
    const start = ['a1']
    toggleFavouriteId(start, 'b2')
    expect(start).toEqual(['a1'])
  })

  it('treats a missing list as empty (edge case: no favourites doc yet)', () => {
    expect(toggleFavouriteId(undefined, 'a1')).toEqual(['a1'])
  })
})

describe('isFavourite', () => {
  it('is true only for ids in the list', () => {
    expect(isFavourite(['a1'], 'a1')).toBe(true)
    expect(isFavourite(['a1'], 'b2')).toBe(false)
    expect(isFavourite(undefined, 'a1')).toBe(false)
  })
})
