import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import MenuItemCard from '../components/MenuItemCard.jsx'

const item = { id: 'x1', name: 'Nasi Lemak Ayam', description: 'Coconut rice', price: 7.5, category: 'Rice', available: true }

// My card shows a "Log in to save favourites" <Link> for guests, and a Link
// needs a router around it, so every render is wrapped in MemoryRouter.
function renderCard(props) {
  return render(
    <MemoryRouter>
      <MenuItemCard item={item} onAdd={() => {}} {...props} />
    </MemoryRouter>,
  )
}

describe('MenuItemCard', () => {
  it('shows the name and the price with two decimals', () => {
    renderCard()
    expect(screen.getByText('Nasi Lemak Ayam')).toBeInTheDocument()
    expect(screen.getByText('RM 7.50')).toBeInTheDocument()
  })

  it('calls onAdd with the item when Add to cart is clicked', async () => {
    const onAdd = vi.fn() // a fake function that records its calls
    renderCard({ onAdd })
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(onAdd).toHaveBeenCalledWith(item)
  })

  it('disables the button when the item is sold out', () => {
    // TODO 3
    renderCard({ item: { ...item, available: false } })
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled()
  })

  it('calls onToggleFavourite with the item id when the heart is clicked', async () => {
    const onToggleFavourite = vi.fn()
    renderCard({ isFavourite: false, onToggleFavourite })
    await userEvent.click(screen.getByRole('button', { name: 'Add to favourites' }))
    expect(onToggleFavourite).toHaveBeenCalledWith('x1')
  })

  // Personal feature (digit 3), Week 11 step.
  it('shows "Waiting to sync" only while the heart is queued', () => {
    const { unmount } = renderCard({ isFavourite: true, isWaiting: true, onToggleFavourite: () => {} })
    expect(screen.getByText('Waiting to sync')).toBeInTheDocument()
    unmount()
    renderCard({ isFavourite: true, isWaiting: false, onToggleFavourite: () => {} })
    expect(screen.queryByText('Waiting to sync')).not.toBeInTheDocument()
  })

  it('shows a log-in link instead of the heart for a guest', () => {
    renderCard() // no onToggleFavourite = guest
    expect(screen.getByRole('link', { name: 'Log in to save favourites' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add to favourites' })).not.toBeInTheDocument()
  })
})
