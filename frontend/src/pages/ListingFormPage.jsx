import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { getCategories } from '../api/catalog.js'
import { errorMessage } from '../api/client.js'
import { createListing, getListing, updateListing } from '../api/listings.js'
import ListingForm from '../components/ListingForm.jsx'
import { useApi } from '../hooks/useApi.js'
import { useUser } from '../hooks/useUser.js'
import { emptyValues, valuesFromListing } from '../utils/listingForm.js'

// the backend can't take uploads, so new listings get its sample picture
const SAMPLE_IMAGE = '/images/campus-share.svg'

// /my-listings/new creates a listing, /my-listings/:id/edit changes one
function ListingFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, userId, loading: usersLoading, error: usersError } = useUser()
  const [lastSave, setLastSave] = useState({})
  // only counts for the listing it belongs to, not the next one you open
  const status = lastSave.id === id ? lastSave.status : undefined

  const categories = useApi((signal) => getCategories({}, { signal }))
  const saved = useApi((signal) => getListing(id, { signal }), [id], { enabled: Boolean(id) })
  // useApi keeps old data while loading, so make sure it's really this listing
  const listing = id && saved.data?.data.id === id ? saved.data.data : null

  async function handleSave(data) {
    if (id) {
      setLastSave({ id, status: 'saving' })
      await updateListing(userId, id, data)
      setLastSave({ id, status: 'saved' })
      saved.reload()
    } else {
      const { data: created } = await createListing(userId, { ...data, images: [SAMPLE_IMAGE] })
      // replace, so "back" doesn't return to the form and create it twice
      navigate(`/my-listings/${created.id}/edit`, { replace: true, state: { justCreated: true } })
    }
  }

  function renderContent() {
    if (usersError) return <p role="alert">{errorMessage(usersError)}</p>
    if (usersLoading) return <p role="status">Loading...</p>
    if (!user) return <p>Choose a user first.</p>
    if (!user.roles.includes('provider')) return <p>{user.name} is not a provider, so they can&apos;t list items.</p>

    const error = categories.error ?? saved.error
    if (error) {
      return (
        <div role="alert">
          <p>{error.status === 404 ? "This listing doesn't exist." : errorMessage(error)}</p>
          {error.status !== 404 && (
            <button
              type="button"
              onClick={() => {
                categories.reload()
                saved.reload()
              }}
            >
              Try again
            </button>
          )}
        </div>
      )
    }
    if (!categories.data || (id && !listing)) return <p role="status">Loading...</p>
    if (listing && listing.providerId !== userId) return <p>You can only edit your own listings.</p>
    if (listing?.status === 'archived') return <p>This listing is archived, so it can&apos;t be changed.</p>

    return (
      <>
        {status === 'saved' && <p role="status">Changes saved.</p>}
        {!status && location.state?.justCreated && (
          <p role="status">Saved. Now add the dates it&apos;s available, so people can request it.</p>
        )}
        {/* a different user or listing needs a fresh form */}
        <ListingForm
          key={`${userId}-${id ?? 'new'}`}
          initialValues={listing ? valuesFromListing(listing) : emptyValues(user)}
          categories={categories.data.data}
          submitLabel={id ? 'Save changes' : 'Create listing'}
          onSave={handleSave}
        />
        {/* the availability periods go here (feature/availability-periods) */}
      </>
    )
  }

  return (
    <section>
      <h1>{id ? 'Edit listing' : 'New listing'}</h1>
      {renderContent()}
    </section>
  )
}

export default ListingFormPage
