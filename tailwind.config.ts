import type { Config } from "tailwindcss";
import { colors as brand } from "./shared/design/tokens";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-lokaly-sans)', 'Figtree', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
  		},
  		colors: {
  			// LOKALY brand tokens — shared/design/tokens.js (see docs/design-system.md)
  			tealy: brand.tealy,
  			ink: brand.ink,
  			pebble: brand.pebble,
  			mist: brand.mist,
  			linen: brand.linen,
  			ash: brand.ash,
  			paper: brand.paper,
  			cloud: brand.cloud,
  			snow: brand.snow,
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			// Blinking cursor in the 6-digit code boxes (shadcn input-otp)
  			'caret-blink': {
  				'0%,70%,100%': { opacity: '1' },
  				'20%,50%': { opacity: '0' }
  			},
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'dot-pulse': {
  				'0%, 80%, 100%': { opacity: '0.25', transform: 'scale(0.85)' },
  				'40%': { opacity: '1', transform: 'scale(1)' }
  			},
  			'fade-in': {
  				from: { opacity: '0' },
  				to: { opacity: '1' }
  			},
  			'rise-in': {
  				from: { opacity: '0', transform: 'translateY(8px) scale(0.99)' },
  				to: { opacity: '1', transform: 'none' }
  			},
  			// PROJ-5: next / previous step of a multi-step form slides in from the side
  			'step-forward': {
  				from: { opacity: '0', transform: 'translateX(24px)' },
  				to: { opacity: '1', transform: 'none' }
  			},
  			'step-back': {
  				from: { opacity: '0', transform: 'translateX(-24px)' },
  				to: { opacity: '1', transform: 'none' }
  			},
  			'collapsible-down': {
  				from: { height: '0', opacity: '0' },
  				to: { height: 'var(--radix-collapsible-content-height)', opacity: '1' }
  			},
  			'collapsible-up': {
  				from: { height: 'var(--radix-collapsible-content-height)', opacity: '1' },
  				to: { height: '0', opacity: '0' }
  			}
  		},
  		animation: {
  			'caret-blink': 'caret-blink 1.25s ease-out infinite',
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			// Motion rules: docs/design-system.md → "Bewegung und Übergänge"
  			'fade-in': 'fade-in 0.25s cubic-bezier(0.2, 0, 0, 1) both',
  			'rise-in': 'rise-in 0.4s cubic-bezier(0.2, 0, 0, 1) both',
  			'collapsible-down': 'collapsible-down 0.25s cubic-bezier(0.2, 0, 0, 1)',
  			'collapsible-up': 'collapsible-up 0.2s cubic-bezier(0.4, 0, 1, 1)',
  			'dot-pulse': 'dot-pulse 1s ease-in-out infinite both',
  			'step-forward': 'step-forward 0.35s cubic-bezier(0.2, 0, 0, 1) both',
  			'step-back': 'step-back 0.35s cubic-bezier(0.2, 0, 0, 1) both',
  			// Loading veil appears only if loading takes longer than 150ms (no flicker on fast pages)
  			'veil-in': 'fade-in 0.25s cubic-bezier(0.2, 0, 0, 1) 0.15s both'
  		}
  	}
  },
  plugins: [],
};
export default config;
