import { AnimatePresence, motion } from 'framer-motion'
import { EXPERIENCE } from '../data/content'
import { journey } from '../lib/journey'
import { scrollToY } from '../lib/motion'
import { setState, useStore } from '../lib/store'
import { Still } from './Intro'

export const NODE_START = 0.42
export const NODE_SPAN = 0.145

const GROUPS = ['Learning program', 'Project experience'] as const

export default function Experience({ still }: { still: boolean }) {
  const node = useStore((s) => s.node)
  const item = node >= 0 ? EXPERIENCE[node] : null

  const goTo = (i: number) => {
    const range = journey.range.experience
    setState({ node: i })
    if (range) scrollToY(range[0] + (range[1] - range[0]) * (NODE_START + NODE_SPAN * (i + 0.5)))
  }

  const title = <h2 className="display reveal text-[clamp(2.2rem,4.6vw,4.4rem)]">Experience</h2>

  if (still) {
    return (
      <section id="experience" className="relative isolate py-28">
        <Still name="experience" />
        <div className="shell">
          {title}
          {GROUPS.map((group) => (
            <div key={group} className="mt-10 max-w-3xl">
              <h3 className="font-display text-xl text-cyan">{group === 'Learning program' ? 'Learning programs' : 'Project experience'}</h3>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {EXPERIENCE.filter((e) => e.group === group).map((e) => (
                  <li key={e.id} className="chip">
                    <div className="chip-body h-full p-5">
                      <h4 className="font-display text-lg font-semibold">{e.title}</h4>
                      <p className="text-sm text-cyan/80">{e.by}</p>
                      <p className="mt-2 text-sm text-ice/75">{e.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section id="experience" className="relative h-[520svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-between overflow-hidden pt-24 pb-6">
        <div className="shell relative">{title}</div>
        <div className="shell relative">
          <div className="max-w-sm" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={item?.id ?? 'intro'} initial={{ opacity: 0, rotateY: -30, x: -30 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.35 }} style={{ transformPerspective: 900 }}>
                {item ? (
                  <div className="chip">
                    <div className="chip-body p-5">
                      <p className="text-sm text-cyan">{item.group}</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold">{item.title}</h3>
                      <p className="text-sm text-ice/60">{item.by}</p>
                      <p className="mt-3 leading-relaxed text-ice/85">{item.text}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-ice/75">Learning programs and practical project work, mapped as separate points. Scroll to connect them.</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-6 grid gap-x-6 gap-y-3 md:max-w-3xl md:grid-cols-[3fr_1fr]">
            {GROUPS.map((group) => (
              <div key={group}>
                <p className="mb-2 text-xs text-ice/55">{group === 'Learning program' ? 'Learning programs' : 'Project experience'}</p>
                <ul className="flex gap-2">
                  {EXPERIENCE.map((e, i) =>
                    e.group === group ? (
                      <li key={e.id} className="flex-1">
                        <button type="button" className="step" aria-current={i === node} onClick={() => goTo(i)}>{e.title}</button>
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
