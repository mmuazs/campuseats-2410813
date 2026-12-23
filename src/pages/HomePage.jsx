import { useVendors } from '../hooks/useVendors.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import VendorCard from '../components/VendorCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const online = useOnlineStatus()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />
  // Offline on the very first visit: nothing is cached yet
  if (!online && vendors.length === 0) {
    return <p className="muted">Connect once to download the menus.</p>
  }

  return (
    <section>
      <h2 className="section-title">Today's vendors</h2>
      <div className="vendor-grid">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </section>
  )
}

export default HomePage