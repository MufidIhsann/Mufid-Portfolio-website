import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { siGithub } from 'simple-icons'
import { PROJECTS, type Project } from '../data/content'
import { asset } from '../lib/assets'
import { journey } from '../lib/journey'
import { scrollToY } from '../lib/motion'
import { setState, useStore } from '../lib/store'
import Modal from './Modal'

function Detail({ project }: { project: Project }) {
  const [shot, setShot] = useState(0)
  return (
    <>
      {project.images.length > 0 ? (
        <>
          <img src={asset(`projects/${project.images[shot]}`)} alt={`Screenshot of ${project.title}`} className="aspect-[16/10] w-full bg-black object-cover" />
          {project.images.length > 1 && (
            <ul className="flex gap-2 overflow-x-auto p-3">
              {project.images.map((name, i) => (
                <li key={name} className="w-24 shrink-0">
                  <button type="button" className="thumb" aria-label={`Screenshot ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)}>
                    <img src={asset(`projects/${name}`)} alt="" className="aspect-[16/10] w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="grid aspect-[16/6] place-items-center bg-black text-sm text-ice/50">Screenshot not added yet</p>
      )}
      <div className="p-6 md:p-8">
        <p className="text-sm text-cyan">{project.kind}</p>
        <h3 className="mt-1 font-display text-2xl font-semibold md:text-4xl">{project.title}</h3>
        <p className="mt-3 leading-relaxed text-ice/80">{project.description}</p>
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="font-display font-semibold">My contribution</dt>
            <dd className="mt-1 text-sm text-ice/70">{project.contribution || 'To be added.'}</dd>
          </div>
          <div>
            <dt className="font-display font-semibold">Technology stack</dt>
            <dd className="mt-2 flex flex-wrap gap-1.5">
              {project.stack.length ? project.stack.map((s) => <span key={s} className="tag !cursor-default">{s}</span>) : <span className="text-sm text-ice/70">To be added.</span>}
            </dd>
          </div>
        </dl>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {project.github ? (
            <a className="btn btn-solid" href={project.github} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={siGithub.path} /></svg>
              GitHub
            </a>
          ) : (
            <span className="text-sm text-ice/50">GitHub link not added yet</span>
          )}
          {project.demo && <a className="btn btn-line" href={project.demo} target="_blank" rel="noreferrer">Live demo</a>}
        </div>
      </div>
    </>
  )
}

export default function Projects({ still }: { still: boolean }) {
  const index = useStore((s) => s.project)
  const open = useStore((s) => s.openProject)
  const project = PROJECTS[index]

  const goTo = (i: number) => {
    const range = journey.range.projects
    setState({ project: i })
    if (range) scrollToY(range[0] + ((range[1] - range[0]) * i) / (PROJECTS.length - 1))
  }

  const modal = open !== null && (
    <Modal label={PROJECTS[open].title} onClose={() => setState({ openProject: null })}>
      <Detail project={PROJECTS[open]} />
    </Modal>
  )

  if (still) {
    return (
      <section id="projects" className="relative py-28">
        <div className="shell">
          <h2 className="display text-[clamp(2.2rem,4.6vw,4.4rem)]">Projects</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {PROJECTS.map((p, i) => (
              <li key={p.id} className="chip">
                <button type="button" className="chip-body block w-full text-left" onClick={() => setState({ openProject: i })}>
                  {p.images[0] ? (
                    <img src={asset(`projects/${p.images[0]}`)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  ) : (
                    <span className="grid aspect-[16/10] place-items-center bg-black text-sm text-ice/50">Screenshot not added yet</span>
                  )}
                  <span className="block p-4">
                    <span className="block text-sm text-cyan">{p.kind}</span>
                    <span className="block font-display text-xl font-semibold">{p.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {modal}
      </section>
    )
  }

  return (
    <section id="projects" className="relative h-[440svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-between overflow-hidden pt-24 pb-6">
        <div className="scrim-left" />
        <div className="shell relative">
          <h2 className="display reveal text-[clamp(2.2rem,4.6vw,4.4rem)]">Projects</h2>
        </div>
        <div className="shell relative">
          <div className="max-w-sm" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={project.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                <p className="text-sm text-cyan">{project.kind}</p>
                <h3 className="mt-1 font-display text-2xl leading-tight font-semibold md:text-4xl">{project.title}</h3>
                <p className="mt-3 hidden leading-relaxed text-ice/75 sm:block">{project.description}</p>
                <button type="button" className="btn btn-solid mt-5" onClick={() => setState({ openProject: index })}>Open project</button>
              </motion.div>
            </AnimatePresence>
          </div>
          <ul className="mt-6 grid grid-cols-4 gap-2 md:max-w-xl">
            {PROJECTS.map((p, i) => (
              <li key={p.id}>
                <button type="button" className="step" aria-current={i === index} onClick={() => goTo(i)}>{p.title.replace(' AI Recruitment Screening', '')}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {modal}
    </section>
  )
}
