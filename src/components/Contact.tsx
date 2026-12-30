import { Mail, Network } from 'lucide-react'
import type { ReactNode } from 'react'
import { siGithub } from 'simple-icons'
import { CONTACT, PROFILE } from '../data/content'
import { scrollToY } from '../lib/motion'
import { Still } from './Intro'

function Channel({ label, value, href, icon }: { label: string; value: string; href: string; icon: ReactNode }) {
  const body = (
    <>
      <span className="round !size-12">{icon}</span>
      <span className="text-left">
        <span className="block font-display text-lg font-semibold">{label}</span>
        <span className="block text-sm text-ice/60">{value}</span>
      </span>
    </>
  )
  return (
    <li className="chip">
      {href ? (
        <a className="chip-body channel" href={href} target={href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer">{body}</a>
      ) : (
        <div className="chip-body channel opacity-60">{body}</div>
      )}
    </li>
  )
}

export default function Contact({ still }: { still: boolean }) {
  const missing = 'Not added yet'
  return (
    <footer id="contact" className={`relative isolate ${still ? '' : 'h-[200svh]'}`}>
      {still && <Still name="contact" />}
      <div className={still ? 'py-32' : 'sticky top-0 flex h-svh flex-col justify-center overflow-hidden'}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgb(12_13_15/.8),transparent)]" />
        <div className="shell relative text-center">
          <h2 className="display reveal mx-auto max-w-4xl text-[clamp(2.4rem,6.6vw,6.4rem)]">Let’s build the next big thing.</h2>
          <ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            <Channel label="LinkedIn" value={CONTACT.linkedin ? 'in/mufidihsann' : missing} href={CONTACT.linkedin} icon={<Network size={20} />} />
            <Channel
              label="GitHub"
              value={CONTACT.github ? CONTACT.github.replace('https://github.com/', '') : missing}
              href={CONTACT.github}
              icon={<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={siGithub.path} /></svg>}
            />
            <Channel label="Email" value={CONTACT.email || missing} href={CONTACT.email ? `mailto:${CONTACT.email}` : ''} icon={<Mail size={20} />} />
          </ul>
          <p className="mt-10 text-sm text-ice/50">
            © {new Date().getFullYear()} {PROFILE.name}.{' '}
            <button type="button" className="underline underline-offset-4" onClick={() => scrollToY(0)}>Back to top</button>
          </p>
        </div>
      </div>
    </footer>
  )
}
