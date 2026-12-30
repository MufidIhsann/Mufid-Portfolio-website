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

export const CERTIFICATES: Certificate[] = []
