import { useEffect, useRef, useState } from 'react'

// A button in the page header that opens a small panel under it.
function HeaderMenu({ label, button, className, children }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event) {
      if (!root.current.contains(event.target)) setOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      root.current.querySelector('button').focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`cursor-pointer ${className}`}
      >
        {button}
      </button>
      {open && (
        <div
          // Every link inside leads away, so choosing one closes the panel.
          onClick={(event) => event.target.closest('a') && setOpen(false)}
          className="panel absolute top-full right-0 z-10 mt-2 w-60 p-2 text-sm shadow-lg"
        >
          {children}
        </div>
      )}
    </div>
  )
}

export default HeaderMenu
