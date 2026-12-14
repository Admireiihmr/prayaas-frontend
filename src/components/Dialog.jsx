import { useEffect, useId, useRef } from 'react'

/** Modal dialog on the native element, which supplies the focus trap, the
 * backdrop and Escape-to-close. */
export default function Dialog({ title, onClose, width, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el.open) el.showModal()
    return () => el.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="dialog"
      style={width ? { '--dialog-width': `${width}px` } : undefined}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // A click whose target is the dialog itself landed on the backdrop.
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="dialog-body">
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
