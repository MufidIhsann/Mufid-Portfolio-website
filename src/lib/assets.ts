/** Filled only by the single-file preview build, which embeds every image in the page. */
export const embedded = (window as { __ASSETS__?: Record<string, string> }).__ASSETS__

/** `path` is relative to public/, without the .webp extension. */
export const asset = (path: string) => embedded?.[path] ?? `./${path}.webp`

export const certificateImage = (file: string) => embedded?.[`certificates/${file}`] ?? `./certificates/${file}`
