import { TECH, PROFILE } from '../data/content'
import { asset } from '../lib/assets'
import { scrollToId } from '../lib/motion'
import { setState, useStore } from '../lib/store'
import ProfileCard from './ProfileCard'

/** A still of the 3D scene, used when motion is reduced or WebGL is missing. */
export function Still({ name }: { name: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <img src={asset(`fallback/${name}`)} alt="" loading="lazy" className="h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(12_13_15/.88),rgb(12_13_15/.35)_60%),linear-gradient(0deg,var(--color-black),transparent_30%)]" />
    </div>
  )
}

export function Hero({ still }: { still: boolean }) {
  const [first, ...rest] = PROFILE.name.split(' ')
  return (
    <section id="home" className="relative isolate min-h-svh overflow-x-clip">
      {still && <Still name="hero" />}
      <div className="scrim-left" />
      <div className="shell relative grid min-h-svh grid-cols-1 content-between gap-10 pt-24 pb-10 md:grid-cols-[1fr_auto] md:content-stretch md:items-end">
        <div className="flex min-h-[calc(100svh-9rem)] flex-col justify-end md:min-h-0">
          <h1 className="display text-[clamp(2.7rem,6.4vw,6.4rem)]">
            {first}
            <br />
            {rest.join(' ')}
          </h1>
          <p className="mt-4 font-display text-lg text-cyan md:text-2xl">{PROFILE.role}</p>
          <p className="mt-3 max-w-md leading-relaxed text-ice/75">{PROFILE.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="btn btn-solid" onClick={() => scrollToId('projects')}>View projects</button>
            <button type="button" className="btn btn-line" onClick={() => scrollToId('certificates')}>Certificates</button>
            <button type="button" className="btn btn-line" onClick={() => scrollToId('contact')}>Contact</button>
          </div>
        </div>
        <div className="justify-self-center md:self-center">
          <ProfileCard still={still} />
        </div>
      </div>
    </section>
  )
}

const FOCUS = [
  ['AI engineering', 'Turning models into features that people can use.'],
  ['Machine learning', 'From raw data to a model whose results can be checked.'],
  ['Software development', 'The web apps and services that carry it all.'],
]

export function Intelligence({ still }: { still: boolean }) {
  return (
    <section id="ai" className={`relative isolate ${still ? 'py-28' : 'h-[240svh]'}`}>
      {still && <Still name="ai" />}
      <div className={still ? '' : 'sticky top-0 flex h-svh items-end overflow-hidden md:items-center'}>
        <div className="scrim-left" />
        <div className="shell relative pb-10 md:pb-0">
          <div className="max-w-md">
            <h2 className="display reveal text-[clamp(2.2rem,4.6vw,4.4rem)]">Intelligent systems</h2>
            <p className="mt-5 leading-relaxed text-ice/75">
              My focus sits where machine learning meets software: data goes in, a model reasons about it, and a product puts the answer to use.
            </p>
            <dl className="mt-8 space-y-5">
              {FOCUS.map(([title, text]) => (
                <div key={title} className="border-l-2 border-blue pl-4">
                  <dt className="font-display text-lg font-semibold">{title}</dt>
                  <dd className="text-sm text-ice/65">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Stack({ still }: { still: boolean }) {
  const active = useStore((s) => s.tech)
  const current = TECH.find((t) => t.id === active)
  return (
    <section id="stack" className={`relative isolate ${still ? 'py-28' : 'h-[220svh]'}`}>
      {still && <Still name="stack" />}
      <div className={still ? 'grid gap-8' : 'sticky top-0 flex h-svh flex-col justify-between overflow-hidden pt-24 pb-6'}>
        <div className="shell">
          <h2 className="display reveal text-[clamp(2.2rem,4.6vw,4.4rem)]">Technology</h2>
          <p className="mt-3 max-w-sm text-ice/70">Pick a tool, on the board or in the list, to see what it is for.</p>
        </div>
        <div className="shell">
          <div className="chip mb-4 max-w-md" data-ui aria-live="polite">
            <div className="chip-body min-h-[6.6rem] px-5 py-4">
              <h3 className="font-display text-xl font-semibold text-cyan">{current?.name ?? 'Ten tools, one board'}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ice/80">{current?.text ?? 'Each one is wired into the hub in the middle.'}</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2">
            {TECH.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="tag"
                  aria-pressed={t.id === active}
                  onClick={() => setState({ tech: t.id })}
                  onPointerEnter={() => setState({ tech: t.id })}
                  onFocus={() => setState({ tech: t.id })}
                >
                  {t.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
