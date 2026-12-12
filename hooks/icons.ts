// Outline icons drawn as SVG, 24-unit grid, stroke only. Hand-drawn shapes.

export const PATHS = {
  doc: 'M7 4h7l4 4v12H7z M14 4v4h4 M9.5 13h5 M9.5 16h3',
  check: 'M7.5 12.5l3 3 6-6.5',
  clock: 'M12 7.5v4.5l3 2',
  cross: 'M8.5 8.5l7 7M15.5 8.5l-7 7',
  pause: 'M10 8.5v7M14 8.5v7',
  half: 'M12 6a6 6 0 0 1 0 12z',
  refresh: 'M7 12a5 5 0 0 1 8.5-3.5M17 12a5 5 0 0 1-8.5 3.5M15.5 5.5v3h-3M8.5 18.5v-3h3',
  chat: 'M6 7h12v8h-7l-4 3v-3H6z',
  alert: 'M12 5.5l7 12.5H5z M12 10.5v3.5 M12 16.2v.3',
  hand: 'M12 6v8 M12 17.5v.5',
  flag: 'M8 19V5.5 M8 6h8.5l-2 3.25 2 3.25H8',
  key: 'M9.5 14.5a3 3 0 1 0 0.01 0z M11.6 12.4l5.4-5.4 M15 9l2 2',
  next: 'M7.5 7l5 5-5 5 M13.5 7l5 5-5 5',
  checks: 'M4.5 12.5l3 3 6-6.5 M11.5 15l.5.5 6-6.5',
  search: 'M10.5 10.5m-4.5 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0 M14 14l4.5 4.5',
  question: 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7 M12 16.3v.3',
  terminal: 'M6 9l3 3-3 3 M11.5 15.5h6',
  server: 'M5 5.5h14v5H5z M5 13.5h14v5H5z M8 8h.5 M8 16h.5',
  user: 'M12 9m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M6 19c.8-2.8 3-4 6-4s5.2 1.2 6 4',
  shield: 'M12 4.5l6.5 2.5v5c0 3.8-2.8 6-6.5 7.5-3.7-1.5-6.5-3.7-6.5-7.5V7z',
  chevron: 'M8 10l4 4 4-4',
} as const

export type IconName = keyof typeof PATHS

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`

const stroke = (d: string, color: string, width = 1.7) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`

// A bare icon.
export function icon(name: IconName, color: string): string {
  return svg(stroke(PATHS[name], color, 2.1))
}

// An icon inside a circle: outlined for quiet sections, filled for loud ones.
// The ring may be dimmer than the icon (`ringColor`) so the glyph stands out.
export function node(name: IconName, color: string, isFilled: boolean, ringColor = color, ink = '#1c1c1c'): string {
  const ring = isFilled
    ? `<circle cx="12" cy="12" r="11.4" fill="${color}"/>`
    : `<circle cx="12" cy="12" r="10.8" fill="none" stroke="${ringColor}" stroke-width="1.6"/>`
  const inner = `<g transform="translate(12 12) scale(0.74) translate(-12 -12)">${stroke(PATHS[name], isFilled ? ink : color, 2.5)}</g>`
  return svg(ring + inner)
}

// A warning triangle: filled, rounded corners, the exclamation mark in ink.
export function warning(color: string, ink = '#1c1c1c'): string {
  return svg(
    `<path d="M12 2.2c.7 0 1.3.4 1.7 1l8.6 15.2c.8 1.4-.2 3.1-1.8 3.1H3.5c-1.6 0-2.6-1.7-1.8-3.1L10.3 3.2c.4-.6 1-1 1.7-1z" fill="${color}"/>` +
      stroke('M12 8.6v5.4', ink, 2.6) +
      stroke('M12 17.4v.1', ink, 2.9),
  )
}

// A step number inside a circle.
export function numbered(n: number, color: string): string {
  return svg(
    `<circle cx="12" cy="12" r="10.6" fill="none" stroke="${color}" stroke-width="1.4"/>` +
      `<text x="12" y="16.2" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="${color}">${n}</text>`,
  )
}
