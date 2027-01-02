import { useRef, useState } from 'react'
import { errorMessage } from '../api/client.js'
import { archiveListing, getListings, updateListing } from '../api/listings.js'
import { useApi } from '../hooks/useApi.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import MyListingRow from './MyListingRow.jsx'

function actionError(error) {
  if (error.code === 'ACTIVE_TRANSACTIONS_EXIST') {
    return "This item still has an open request or rental, so it can't be archived yet. You can pause it for now."
  }
  return errorMessage(error)
}

function MyListings({ userId }) {
  const [showArchived, setShowArchived] = useState(false)
  const [toArchive, setToArchive] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [problem, setProblem] = useState(null)
  const [message, setMessage] = useState('')
  const busy = useRef(false)

  // the backend only takes one status per request
  const load = (status, signal) => getListings({ providerId: userId, status, limit: 100 }, { signal })
  const current = useApi(
    async (signal) => {
      const [active, paused] = await Promise.all([load('active', signal), load('inactive', signal)])
      return [...active.data, ...paused.data]
    },
    [userId],
  )
  const archived = useApi((signal) => load('archived', signal), [userId], { enabled: showArchived })

  async function run(listing, action, doneMessage) {
    // a ref, because two fast clicks can both come before the buttons are disabled
    if (busy.current) return
    busy.current = true
    setBusyId(listing.id)
    setProblem(null)
    setMessage('')
    try {
      await action()
      setMessage(doneMessage)
    } catch (error) {
      setProblem({ id: listing.id, text: actionError(error) })
    } finally {
      busy.current = false
      setBusyId(null)
      setToArchive(null)
      current.reload()
      archived.reload()
    }
  }

  const changeStatus = (listing, status) =>
    run(
      listing,
      () => updateListing(userId, listing.id, { status }),
      status === 'active' ? `${listing.title} is active again.` : `${listing.title} is paused.`,
    )

  const renderRows = (items) => (
    <ul className="my-listings">
      {items.map((listing) => (
        <MyListingRow
          key={listing.id}
          listing={listing}
          busy={busyId !== null}
          error={problem?.id === listing.id ? problem.text : null}
          onPause={() => changeStatus(listing, 'inactive')}
          onActivate={() => changeStatus(listing, 'active')}
          onArchive={() => setToArchive(listing)}
        />
      ))}
    </ul>
  )

  const renderError = ({ error, reload }) => (
    <div role="alert">
      <p>{errorMessage(error)}</p>
      <button type="button" onClick={reload}>
        Try again
      </button>
    </div>
  )

  return (
    <>
      <p role="status">{message}</p>

      {current.error && renderError(current)}
      {!current.data && current.loading && <p>Loading your items...</p>}
      {current.data?.length === 0 && <p>You have no active or paused items.</p>}
      {current.data?.length > 0 && renderRows(current.data)}

      <button type="button" aria-expanded={showArchived} onClick={() => setShowArchived(!showArchived)}>
        {showArchived ? 'Hide archived' : 'Show archived'}
      </button>
      {showArchived && (
        <>
          {archived.error && renderError(archived)}
          {!archived.data && archived.loading && <p>Loading archived items...</p>}
          {archived.data?.data.length === 0 && <p>You have no archived items.</p>}
          {archived.data?.data.length > 0 && renderRows(archived.data.data)}
        </>
      )}

      {toArchive && (
        <ConfirmDialog
          title={`Archive ${toArchive.title}?`}
          confirmLabel="Archive"
          busy={busyId !== null}
          onCancel={() => setToArchive(null)}
          onConfirm={() =>
            run(toArchive, () => archiveListing(userId, toArchive.id), `${toArchive.title} is archived.`)
          }
        >
          <p>You can&apos;t undo this. The item can&apos;t be edited, rented or activated again.</p>
          {toArchive.status === 'active' && (
            <p>If you only want to stop requests for a while, pause it instead.</p>
          )}
        </ConfirmDialog>
      )}
    </>
  )
}

export default MyListings
