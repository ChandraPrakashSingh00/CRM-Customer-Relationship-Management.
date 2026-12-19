import { useState } from 'react'
import Dialog from './Dialog.jsx'
import ErrorMessage from './ErrorMessage.jsx'

// A dialog around one form. `save` gets the field values and may throw an ApiError;
// `children` is called with the error messages per field.
function FormDialog({ title, submitLabel, save, onSaved, onClose, children }) {
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setSaving(true)
    setError(null)
    try {
      onSaved(await save(values))
    } catch (requestError) {
      setError(requestError)
      setSaving(false)
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        {error && (
          <div className="sm:col-span-2">
            <ErrorMessage>{error.message}</ErrorMessage>
          </div>
        )}

        {children(error?.fields ?? {})}

        <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={(event) => event.currentTarget.closest('dialog').close()}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default FormDialog
