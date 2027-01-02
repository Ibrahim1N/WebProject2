import { useEffect, useRef } from 'react'
import '../styles/confirm-dialog.css'

// render it only while the question is open
function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Cancel', busy, onConfirm, onCancel }) {
  const dialogRef = useRef(null)

  // showModal keeps the focus inside the box, the "open" attribute doesn't
  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      onCancel={(event) => {
        // Escape key
        event.preventDefault()
        if (!busy) onCancel()
      }}
    >
      <h2 id="confirm-dialog-title">{title}</h2>
      {children}
      <div className="confirm-dialog-buttons">
        <button type="button" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="button-danger" disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
