/**
 * All text on the site comes from this file (certificates live in certificates.ts).
 * Leave a value empty when you do not have it yet: the site hides the link or says it is still to be added.
 */
export const PROFILE = {
  name: 'Muhammad Mufid Ihsan',
  role: 'AI Engineer & Software Developer',
  location: 'Pekanbaru, Riau, Indonesia',
  study: 'Informatics Engineering, Universitas Muhammadiyah Riau',
  intro: 'I build software that puts AI to work, and keep learning by shipping it.',
  portrait: './img/portrait.webp',
}

export const CONTACT = {
  linkedin: 'https://www.linkedin.com/in/mufidihsann',
  github: 'https://github.com/MufidIhsann',
  email: 'muhammadmufidihsan@gmail.com',
}

export type Tech = { id: string; name: string; text: string }

export const TECH: Tech[] = [
  { id: 'python', name: 'Python', text: 'The main language for data work, model training and AI services.' },
  { id: 'react', name: 'React', text: 'Component-based interfaces for web apps, including this portfolio.' },
  { id: 'javascript', name: 'JavaScript', text: 'The language of the browser, used for interaction and app logic.' },
  { id: 'typescript', name: 'TypeScript', text: 'Typed JavaScript that keeps larger front ends safe to change.' },
  { id: 'fastapi', name: 'FastAPI', text: 'Typed HTTP APIs that put Python models behind a web service.' },
  { id: 'ml', name: 'Machine Learning', text: 'Preparing data, training models and measuring how well they do.' },
  { id: 'ai', name: 'Artificial Intelligence', text: 'Designing systems that read, rank, recommend and assist.' },
  { id: 'github', name: 'GitHub', text: 'Version control, code review and a public home for projects.' },
  { id: 'docker', name: 'Docker', text: 'Packaging services so they run the same on every machine.' },
  { id: 'supabase', name: 'Supabase', text: 'Postgres, auth and file storage as a ready backend.' },
]

export type Project = {
  id: string
  title: string
  kind: string
  description: string
  contribution: string
  stack: string[]
  github: string
  demo: string
  /** Real screenshots only, placed in public/projects/ */
  images: string[]
}

export const PROJECTS: Project[] = [
  {
    id: 'moi',
    title: 'MOI Brands AI Recruitment Screening',
    kind: 'Capstone project',
    description: 'A capstone project that applies AI to recruitment screening for MOI Brands.',
    contribution:
      'Screening model and deployment for the AI recruitment portal: feature engineering, scoring rubric, XGBoost/LightGBM training, threshold calibration, FastAPI + Docker API.',
    stack: ['Python', 'scikit-learn', 'XGBoost', 'LightGBM', 'FastAPI', 'Docker'],
    github: 'https://github.com/MufidIhsann/MOI-Model',
    demo: 'https://moibrands.vercel.app/',
    images: ['moi-1', 'moi-2'],
  },
  {
    id: 'smartcafe',
    title: 'SmartCafe',
    kind: 'Website concept',
    description:
      'A cinematic, scroll-driven website concept for a coffee shop, with a 3D card menu, pinned room showcases and a horizontal gallery.',
    contribution: 'Creative brief and art direction. Implemented with AI assistance.',
    stack: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Framer Motion', 'React Three Fiber'],
    github: '',
    demo: '',
    images: ['smartcafe-1', 'smartcafe-2', 'smartcafe-3', 'smartcafe-4'],
  },
  {
    id: 'portfolio',
    title: 'Personal Portfolio',
    kind: 'This website',
    description: 'An explorable 3D world that presents my work, from a motherboard hero to a particle constellation.',
    contribution: 'Visual direction and content. Implemented with AI assistance.',
    stack: ['React', 'Vite', 'TypeScript', 'Three.js', 'React Three Fiber', 'GSAP', 'Lenis'],
    github: 'https://github.com/MufidIhsann/Mufid-Portfolio-website',
    demo: '',
    images: ['portfolio-1', 'portfolio-2', 'portfolio-3'],
  },
  {
    id: 'habit',
    title: 'Daily Habit Tracker',
    kind: 'Mobile app',
    description: 'A habit tracking app with gamification, mood tracking and dark and light themes.',
    contribution: '',
    stack: ['React Native', 'Expo', 'Supabase'],
    github: '',
    demo: '',
    images: [],
  },
]

export type Experience = {
  id: string
  title: string
  group: 'Learning program' | 'Project experience'
  by: string
  text: string
}

export const EXPERIENCE: Experience[] = [
  {
    id: 'asah',
    title: 'Asah 2026',
    group: 'Learning program',
    by: 'Led by Dicoding',
    text: 'An intensive study program. I follow the Next-Gen AI Engineer path.',
  },
  {
    id: 'camp',
    title: 'MBKM Coding Camp 2026',
    group: 'Learning program',
    by: 'Powered by DBS Foundation with Dicoding',
    text: 'Coding camp on the AI Engineer track.',
  },
  {
    id: 'elevate',
    title: 'Microsoft Elevate AI',
    group: 'Learning program',
    by: 'Microsoft',
    text: 'AI skills training from the Microsoft Elevate initiative.',
  },
  {
    id: 'moi',
    title: 'MOI Brands Capstone',
    group: 'Project experience',
    by: 'AI Recruitment Screening',
    text: 'Practical project work: applying AI to the screening stage of recruitment.',
  },
]

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'ai', label: 'AI' },
  { id: 'stack', label: 'Stack' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]
