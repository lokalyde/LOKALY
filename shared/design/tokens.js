// LOKALY design tokens – shared by the website (tailwind.config.ts) and the app
// (mobile/tailwind.config.js). Source of truth: docs/design-system.md.
// Plain CommonJS so both Tailwind configurations can load it.

/** Brand and neutral colours (light theme only). */
const colors = {
  tealy: { DEFAULT: '#00626d', light: '#2a9eab' },
  ink: '#222222',
  pebble: '#6a6a6a',
  mist: '#c1c1c1',
  linen: '#ebebeb',
  ash: '#dddddd',
  paper: '#f7f7f7',
  // Grey of round buttons and filter pills (Airbnb host area), hover: linen
  cloud: '#f2f2f2',
  snow: '#ffffff',
  // Errors (same tone as the website's shadcn "destructive")
  danger: '#ef4444',
}

/** Corner radii in px. Text buttons and inputs: 8 (founder's decision 2026-12-08). */
const radius = {
  control: 8, // buttons, inputs
  card: 12,
  sheet: 20, // sign-in card / bottom sheets
}

/** Font weights available in Lokaly Sans. */
const fontWeights = { regular: 400, medium: 500, semibold: 600, bold: 700, black: 900 }

module.exports = { colors, radius, fontWeights }
