import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CERTIFICATES, type Certificate } from '../data/certificates'
import { certificateImage } from '../lib/assets'
import Modal from './Modal'

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function sheen(e: React.PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - box.left) / box.width
  const y = (e.clientY - box.top) / box.height
  e.currentTarget.style.setProperty('--mx', `${x * 100}%`)
  e.currentTarget.style.setProperty('--my', `${y * 100}%`)
  e.currentTarget.style.setProperty('--rx', `${(0.5 - y) * 10}deg`)
  e.currentTarget.style.setProperty('--ry', `${(x - 0.5) * 12}deg`)
}
const rest = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

export default function Certificates() {
  const row = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<Certificate | null>(null)
  const empty = CERTIFICATES.length === 0

  // cards curve away from the centre of the row
  useEffect(() => {
    const el = row.current!
    const curve = () => {
      const middle = el.scrollLeft + el.clientWidth / 2
      for (const li of Array.from(el.children) as HTMLElement[]) {
        const d = Math.max(-1, Math.min(1, (li.offsetLeft + li.offsetWidth / 2 - middle) / (el.clientWidth / 2)))
        li.style.transform = `perspective(1100px) rotateY(${-d * 28}deg) translateZ(${-Math.abs(d) * 80}px)`
      }
    }
    if (el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
    curve()
    el.addEventListener('scroll', curve, { passive: true })
    window.addEventListener('resize', curve)
    return () => {
      el.removeEventListener('scroll', curve)
      window.removeEventListener('resize', curve)
    }
  }, [])

  const step = (by: number) => {
    const el = row.current!
    el.scrollBy({ left: by * ((el.firstElementChild as HTMLElement).offsetWidth + 28), behavior: 'smooth' })
  }

  return (
    <section id="certificates" className="relative flex min-h-svh flex-col justify-center py-24">
      <div className="shell flex items-end justify-between gap-6">
        <div>
          <h2 className="display reveal text-[clamp(2.2rem,4.6vw,4.4rem)]">Certificate archive</h2>
          <p className="mt-3 max-w-md text-ice/70">
            {empty ? 'The archive is ready. Certificates are being added.' : 'Select a document to read it in full and verify it.'}
          </p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className="round" aria-label="Previous certificate" onClick={() => step(-1)}><ChevronLeft /></button>
          <button type="button" className="round" aria-label="Next certificate" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </div>

      <ul ref={row} className="cert-row">
        {empty
          ? [0, 1, 2, 3, 4].map((i) => (
              <li key={i}>
                <div className="holo" style={{ animationDelay: `${-i * 1.3}s` }} onPointerMove={sheen} onPointerLeave={rest}>
                  <div className="holo-face grid place-items-center">
                    <p className="px-6 text-center text-sm text-ice/45">Certificate slot</p>
                  </div>
                </div>
              </li>
            ))
          : CERTIFICATES.map((c, i) => (
              <li key={c.title}>
                <button type="button" className="holo" style={{ animationDelay: `${-i * 1.3}s` }} onPointerMove={sheen} onPointerLeave={rest} onClick={() => setOpen(c)}>
                  <span className="holo-face">
                    <img src={certificateImage(c.image)} alt="" loading="lazy" className="h-full w-full object-contain" />
                  </span>
                  <span className="block px-4 py-3 text-left">
                    <span className="block font-display font-semibold">{c.title}</span>
                    <span className="block text-sm text-ice/65">{c.organization}, {formatDate(c.date)}</span>
                  </span>
                </button>
              </li>
            ))}
      </ul>

      {open && (
        <Modal label={open.title} onClose={() => setOpen(null)}>
          <img src={certificateImage(open.image)} alt={`${open.title}, issued by ${open.organization}`} className="max-h-[66svh] w-full bg-black object-contain" />
          <div className="flex flex-wrap items-end justify-between gap-4 p-6">
            <div>
              <h3 className="font-display text-2xl font-semibold">{open.title}</h3>
              <p className="text-ice/70">{open.organization}, {formatDate(open.date)}</p>
            </div>
            {open.verifyUrl && (
              <a className="btn btn-solid" href={open.verifyUrl} target="_blank" rel="noreferrer">Verify <ExternalLink size={16} /></a>
            )}
          </div>
        </Modal>
      )}
    </section>
  )
}
