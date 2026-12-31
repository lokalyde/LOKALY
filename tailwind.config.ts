import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";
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
  			// PROJ-10: a photo picked up to swap lifts a little and tilts
  			lift: {
  				from: { transform: 'none' },
  				to: { transform: 'scale(1.04) rotate(2deg)' }
  			},
  			'step-forward': {
  				from: { opacity: '0', transform: 'translateX(24px)' },
  				to: { opacity: '1', transform: 'none' }
  			},
  			'step-back': {
  				from: { opacity: '0', transform: 'translateX(-24px)' },
  				to: { opacity: '1', transform: 'none' }
  			},
  			// PROJ-10 (prototype 2026-12-30): "+3" floats up from the stock field
  			'float-up': {
  				'0%': { opacity: '0', transform: 'translate(-50%, 4px) scale(0.9)' },
  				'20%': { opacity: '1', transform: 'translate(-50%, -6px) scale(1)' },
  				'100%': { opacity: '0', transform: 'translate(-50%, -34px) scale(1)' }
  			},
  			// PROJ-10: a choice that does not fit shakes briefly
  			'nope': {
  				'0%, 100%': { transform: 'none' },
  				'20%, 60%': { transform: 'translateX(-6px)' },
  				'40%, 80%': { transform: 'translateX(6px)' }
  			},
  			// PROJ-10: the box on the shipping intro turns slowly
  			'box-turn': {
  				from: { transform: 'rotateX(-24deg) rotateY(0deg)' },
  				to: { transform: 'rotateX(-24deg) rotateY(360deg)' }
  			},
  			// PROJ-7: cards of a newly chosen tab in "Shop bearbeiten" (founder's prototype)
  			'tab-in': {
  				from: { opacity: '0', transform: 'translateY(8px)' },
  				to: { opacity: '1', transform: 'none' }
  			},
  			// PROJ-7 tab pill (2026-12-25): arrives without overshoot; the trailing inner side gives a little
  			'pill-give': {
  				'0%, 45%': { transform: 'scaleX(1)' },
  				'70%': { transform: 'scaleX(0.94)' },
  				'100%': { transform: 'scaleX(1)' }
  			},
  			// PROJ-52 "Heute": step cards come in one after another (2026-12-24)
  			'card-in': {
  				'0%': { opacity: '0', transform: 'translateY(28px) scale(0.94)' },
  				'60%': { opacity: '1', transform: 'translateY(-3px) scale(1.01)' },
  				'100%': { opacity: '1', transform: 'none' }
  			},
  			// PROJ-52: tiles of "Einblicke" on hover
  			'icon-pop': {
  				'0%': { transform: 'scale(1) rotate(0deg)' },
  				'45%': { transform: 'scale(1.3) rotate(72deg)' },
  				'100%': { transform: 'scale(1) rotate(144deg)' }
  			},
  			'icon-wiggle': {
  				'0%, 100%': { transform: 'rotate(0deg)' },
  				'20%': { transform: 'rotate(-14deg) translateY(-2px)' },
  				'40%': { transform: 'rotate(11deg) translateY(-2px)' },
  				'60%': { transform: 'rotate(-7deg)' },
  				'80%': { transform: 'rotate(4deg)' }
  			},
  			'icon-twinkle': {
  				'0%, 100%': { transform: 'scale(1) rotate(0deg)' },
  				'50%': { transform: 'scale(1.35) rotate(20deg)' }
  			},
  			'icon-hop': {
  				'0%, 100%': { transform: 'translateY(0)' },
  				'35%': { transform: 'translateY(-5px)' },
  				'65%': { transform: 'translateY(1px)' }
  			},
  			// PROJ-52: small moves inside the order filter icons
  			'icon-letter': {
  				'0%': { opacity: '0', transform: 'translateY(-9px)' },
  				'25%': { opacity: '1' },
  				'70%': { transform: 'translateY(1px)' },
  				'100%': { opacity: '1', transform: 'none' }
  			},
  			'icon-rewind': {
  				from: { transform: 'rotate(0deg)' },
  				to: { transform: 'rotate(-360deg)' }
  			},
  			'icon-hatch': {
  				'0%, 100%': { transform: 'rotate(0deg)' },
  				'35%, 65%': { transform: 'rotate(-85deg)' }
  			},
  			'icon-wheel': {
  				'0%, 100%': { transform: 'translateY(0)' },
  				'30%': { transform: 'translateY(-0.8px)' },
  				'60%': { transform: 'translateY(0.4px)' }
  			},
  			'icon-cross': {
  				'0%': { transform: 'rotate(0deg) scale(1)' },
  				'40%': { transform: 'rotate(90deg) scale(0.7)' },
  				'100%': { transform: 'rotate(180deg) scale(1)' }
  			},
  			'icon-shake': {
  				'0%, 100%': { transform: 'translateX(0)' },
  				'20%': { transform: 'translateX(-1.5px)' },
  				'40%': { transform: 'translateX(1.5px)' },
  				'60%': { transform: 'translateX(-1px)' },
  				'80%': { transform: 'translateX(1px)' }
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
  			lift: 'lift 0.25s cubic-bezier(0.34, 1.4, 0.5, 1) both',
  			'step-forward': 'step-forward 0.35s cubic-bezier(0.2, 0, 0, 1) both',
  			'step-back': 'step-back 0.35s cubic-bezier(0.2, 0, 0, 1) both',
  			'float-up': 'float-up 0.9s cubic-bezier(0.2, 0, 0, 1) both',
  			'nope': 'nope 0.4s ease-in-out both',
  			'box-turn': 'box-turn 14s linear infinite',
  			'tab-in': 'tab-in 0.25s cubic-bezier(0.2, 0, 0, 1) both',
  			'pill-give': 'pill-give 0.5s cubic-bezier(0.3, 0, 0.3, 1) both',
  			'card-in': 'card-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
  			'icon-pop': 'icon-pop 0.6s cubic-bezier(0.34, 1.4, 0.5, 1) both',
  			'icon-wiggle': 'icon-wiggle 0.7s ease-in-out both',
  			'icon-twinkle': 'icon-twinkle 0.6s cubic-bezier(0.34, 1.4, 0.5, 1) both',
  			'icon-hop': 'icon-hop 0.5s cubic-bezier(0.34, 1.4, 0.5, 1) both',
  			'icon-letter': 'icon-letter 0.6s cubic-bezier(0.34, 1.4, 0.5, 1) both',
  			'icon-rewind': 'icon-rewind 0.8s cubic-bezier(0.65, 0, 0.35, 1) both',
  			'icon-hatch': 'icon-hatch 1.3s cubic-bezier(0.45, 0, 0.25, 1) both',
  			'icon-wheel': 'icon-wheel 0.4s ease-in-out 3',
  			'icon-cross': 'icon-cross 0.6s cubic-bezier(0.34, 1.4, 0.5, 1) both',
  			'icon-shake': 'icon-shake 0.45s ease-in-out both',
  			// Loading veil appears only if loading takes longer than 150ms (no flicker on fast pages)
  			'veil-in': 'fade-in 0.25s cubic-bezier(0.2, 0, 0, 1) 0.15s both'
  		}
  	}
  },
  // Enter/exit animations of the shadcn/ui parts (animate-in, slide-in-from-right, …)
  plugins: [animate],
};
export default config;
