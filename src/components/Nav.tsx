import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NAV } from '../data/content'
import { lockScroll, scrollToId } from '../lib/motion'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')

  useEffect(() => {
    const onScroll = () => {
      const middle = window.innerHeight / 2
      const found = [...NAV].reverse().find((item) => {
        const el = document.getElementById(item.id)
        return el && el.getBoundingClientRect().top <= middle
      })
      setCurrent(found?.id ?? 'home')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    lockScroll(open)
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    lockScroll(false)
    requestAnimationFrame(() => scrollToId(id))
  }

  const links = (className: string) =>
    NAV.map((item) => (
      <li key={item.id}>
        <button type="button" className={className} aria-current={current === item.id} onClick={() => go(item.id)}>{item.label}</button>
      </li>
    ))

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="absolute inset-0 -z-10 h-28 bg-gradient-to-b from-black via-black/70 to-transparent" />
      <nav className="shell flex h-[4.5rem] items-center justify-between gap-4" aria-label="Main">
        <button type="button" className="font-display text-lg font-semibold" onClick={() => go('home')}>
          Mufid Ihsan
        </button>
        <ul className="hidden items-center gap-7 lg:flex">{links('nav-link')}</ul>
        <button type="button" className="grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul
            className="shell fixed inset-x-0 top-[4.5rem] bottom-0 flex flex-col justify-center gap-4 bg-black/95 lg:hidden"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            {links('nav-link font-display !text-4xl')}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}
