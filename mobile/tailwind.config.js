const plugin = require('tailwindcss/plugin')
const { colors, radius } = require('../shared/design/tokens')

/** PROJ-3: Same colour names as the website (bg-tealy, text-ink …). Light theme only. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  // PROJ-3: The app is always light. "class" means dark styles only apply on request – never.
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ...colors,
        // shadcn-style names used by React Native Reusables (values in src/global.css)
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--primary-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
      },
      borderRadius: {
        control: `${radius.control}px`,
        card: `${radius.card}px`,
        sheet: `${radius.sheet}px`,
        // Text buttons and inputs: 8px (founder's decision 2026-12-08)
        sm: '6px',
        md: `${radius.control}px`,
        lg: `${radius.card}px`,
        xl: '16px',
      },
      fontFamily: {
        sans: ['LokalySans-Regular'],
      },
    },
  },
  // On phones every weight of Lokaly Sans is its own font file, so the usual
  // weight classes (font-medium, font-bold …) select the matching file instead.
  corePlugins: { fontWeight: false },
  plugins: [
    require('tailwindcss-animate'),
    plugin(({ addUtilities }) =>
      addUtilities({
        '.font-normal': { fontFamily: 'LokalySans-Regular' },
        '.font-medium': { fontFamily: 'LokalySans-Medium' },
        '.font-semibold': { fontFamily: 'LokalySans-SemiBold' },
        '.font-bold': { fontFamily: 'LokalySans-Bold' },
        '.font-extrabold': { fontFamily: 'LokalySans-Bold' },
        '.font-black': { fontFamily: 'LokalySans-Black' },
      })
    ),
  ],
}
