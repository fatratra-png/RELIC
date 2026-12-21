/** Prefix a /public path with the deploy base path (GitHub Pages serves under /RELIC). */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
