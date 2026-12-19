import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'

const VARIANTS = {
  modal: 'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl rounded-lg',
  drawer:
    'my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-lg transition-transform duration-200 motion-reduce:transition-none starting:translate-x-full',
}

// Shown for as long as it is rendered. Calls onClose after Escape or the close button;
// buttons inside can close it with closest('dialog').close().
function Dialog({ title, variant = 'modal', onClose, children }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    // Closing before removal hands focus back to the control that opened the dialog.
    return () => dialog.close()
  }, [])

  function handleClose() {
    // Strict Mode closes and reopens the dialog on mount; that is not a real close.
    if (dialogRef.current && !dialogRef.current.open) onClose()
  }

  function handleMouseDown(event) {
    if (variant === 'drawer' && event.target === event.currentTarget) event.currentTarget.close()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onMouseDown={handleMouseDown}
      className={`overscroll-contain bg-white text-ink shadow-xl backdrop:bg-ink/40 ${VARIANTS[variant]}`}
    >
      <div className="relative min-h-full p-5 sm:p-6">
        <h2 id={titleId} className="pr-12 text-xl font-semibold wrap-anywhere">
          {title}
        </h2>
        {children}
        {/* Last in the DOM, so opening the dialog focuses its first field instead. */}
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current.close()}
          className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-md text-muted hover:bg-page hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
    </dialog>
  )
}

export default Dialog
