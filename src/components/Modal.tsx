import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { lockScroll } from '../lib/motion'

export default function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    lockScroll(true)
    return () => lockScroll(false)
  }, [])
  return (
    <dialog ref={ref} aria-label={label} className="modal" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} data-lenis-prevent>
      <motion.div
        className="chip"
        initial={{ opacity: 0, rotateX: 18, y: 60, scale: 0.96 }}
        animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformPerspective: 1300 }}
      >
        <div className="chip-body">
          <button type="button" className="modal-close" aria-label="Close" onClick={onClose}><X size={20} /></button>
          {children}
        </div>
      </motion.div>
    </dialog>
  )
}
