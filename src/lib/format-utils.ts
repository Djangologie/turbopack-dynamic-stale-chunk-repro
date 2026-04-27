/**
 * Utility module imported by ItemCard (dynamic chunk).
 *
 * BUG TRIGGER: After editing this file while the dev server is running,
 * Turbopack should invalidate the chunk that imports it. Instead, the lazy
 * chunk loaded by next/dynamic retains a stale reference to the old module
 * graph. The chunk hash does NOT update, even after `rm -rf .next` + restart.
 *
 * Steps to reproduce the stale chunk:
 * 1. Start dev server (`npm run dev`)
 * 2. Load the page — items render fine
 * 3. Edit this file (e.g., change the prefix in formatCategory)
 * 4. Save — HMR fires but the dynamic chunk still uses the OLD version
 * 5. Hard refresh — still stale
 * 6. `rm -rf .next` + restart — STILL stale (chunk hash unchanged)
 *
 * With `next build` (Webpack), this does NOT happen.
 */

export function formatCategory(cat: string): string {
  return `[${cat.toUpperCase()}]`
}

export function formatTitle(title: string): string {
  return title.length > 30 ? title.slice(0, 30) + "…" : title
}
