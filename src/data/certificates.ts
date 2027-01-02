/**
 * Add a certificate in two steps:
 *   1. put the real certificate image in public/certificates/
 *   2. add an entry to the list below
 *
 * Example:
 *   {
 *     title: 'Course name exactly as printed',
 *     organization: 'Issuer',
 *     date: '2026-05-20',
 *     image: 'course-name.webp',
 *     verifyUrl: 'https://...', // optional
 *   },
 */
export type Certificate = {
  title: string
  organization: string
  date: string
  image: string
  verifyUrl?: string
}

export const CERTIFICATES: Certificate[] = [
  {
    title: 'Belajar Fundamental Deep Learning',
    organization: 'Dicoding',
    date: '2026-11-20',
    image: 'dicoding-deep-learning.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/1RXYDE3QMXVM',
  },
  {
    title: 'Belajar Machine Learning untuk Pemula',
    organization: 'Dicoding',
    date: '2026-10-09',
    image: 'dicoding-machine-learning.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/NVP7WQ7D4ZR0',
  },
  {
    title: 'Belajar Fundamental Generative AI',
    organization: 'Dicoding',
    date: '2026-10-20',
    image: 'dicoding-generative-ai.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/72ZDM0Q9JZYW',
  },
  {
    title: 'Belajar Dasar Cloud dan Gen AI di AWS',
    organization: 'Dicoding',
    date: '2026-10-03',
    image: 'dicoding-cloud-gen-ai-aws.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/0LZ0J2KK0X65',
  },
  {
    title: 'Memulai Pemrograman dengan Python',
    organization: 'Dicoding',
    date: '2026-09-06',
    image: 'dicoding-python.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/MRZMV4KV3ZYQ',
  },
  {
    title: 'Spec-Driven Development dengan Kiro',
    organization: 'Dicoding',
    date: '2026-09-03',
    image: 'dicoding-kiro.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/N9ZO07R9YXG5',
  },
  {
    title: 'AWS AI Academy 2026 — Basic & Beginner',
    organization: 'Dicoding x AWS',
    date: '2026-09-01',
    image: 'aws-ai-academy-2026.webp',
  },
  {
    title: 'Belajar Dasar AI',
    organization: 'Dicoding',
    date: '2026-08-27',
    image: 'dicoding-dasar-ai.webp',
    verifyUrl: 'https://www.dicoding.com/certificates/NVP7W1E74ZR0',
  },
]
