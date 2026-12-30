import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { PROFILE, CONTACT } from '../data/content'
import { asset } from '../lib/assets'

/** The portrait is shown as supplied: effects sit on the frame and below the face only. */
export default function ProfileCard({ still }: { still: boolean }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 140, damping: 16 }
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-14, 14]), spring)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [11, -11]), spring)
  const sheen = useTransform([x, y], ([a, b]: number[]) => `radial-gradient(60% 45% at ${(a + 0.5) * 100}% ${(b + 0.5) * 100}%, rgb(255 255 255 / .22), transparent 70%)`)

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (still) return
    const box = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - box.left) / box.width - 0.5)
    y.set((e.clientY - box.top) / box.height - 0.5)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <div className="card-stage" data-ui onPointerMove={move} onPointerLeave={leave}>
      <div className="card-float">
        <motion.article className="profile" style={{ rotateX, rotateY, transformPerspective: 1000 }}>
          <div className="profile-inner">
            <div className="relative aspect-square overflow-hidden">
              <img src={asset('img/portrait')} alt={`Portrait of ${PROFILE.name}`} width={900} height={900} className="h-full w-full object-cover" />
            </div>
            <div className="px-5 pt-4 pb-5">
              <h2 className="font-display text-xl leading-tight font-semibold">{PROFILE.name}</h2>
              <p className="mt-1 text-sm text-cyan">{PROFILE.role}</p>
              <p className="mt-3 text-[0.8rem] leading-relaxed text-ice/65">{PROFILE.study}<br />{PROFILE.location}</p>
              {CONTACT.linkedin && (
                <a className="btn btn-line mt-4 !py-2 !text-sm" href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn profile</a>
              )}
            </div>
            <motion.div className="pointer-events-none absolute inset-0" style={{ background: sheen }} />
          </div>
        </motion.article>
      </div>
    </div>
  )
}
