/** @type {import('tailwindcss').Config} */

// ─────────────────────────────────────────────────────────────────────────────
// Researo palette
//
// One neutral spine (navy tinted), one accent (mustard), and two supporting
// roles. Every stop that carries text has been checked against WCAG AA.
//
//   navy      spine. text, headings, primary buttons, dark surfaces.
//   mustard   the single accent. active states, highlights, badges, charts.
//   danger    semantic only. errors, destructive actions. never decoration.
//   sky       tint only. washes, chart series, hover surfaces. never text.
//
// The legacy palette names below (red, amber, blue, purple, …) are remapped
// onto these four roles so existing markup inherits the system. Prefer the
// role names (navy / mustard / danger / sky) in new code.
// ─────────────────────────────────────────────────────────────────────────────

const neutral = {
  50: '#F7F9FB',
  100: '#EDF1F5',
  200: '#DDE4EC',
  300: '#B9C4D0',
  400: '#64768B', // text safe, 4.66:1 — muted copy lives here
  500: '#566779', // 6.02:1
  600: '#4A5A6E', // 7.05:1 — body copy
  700: '#354354', // 10.09:1
  800: '#22303F', // 13.44:1
  900: '#0D1B2A', // 17.39:1 — ink, headings
};

const navy = {
  50: '#EFF4FA',
  100: '#DCE7F3',
  200: '#BBCEE4',
  300: '#7FA3CA',
  400: '#3F6EA3', //  5.29:1 as text
  500: '#2F5A8C', //  7.09:1 as text, 7.09:1 white on it
  600: '#12345C', // 12.56:1 — primary button
  700: '#0F2A4A',
  800: '#0D2340',
  900: '#0D1B2A',
};

// Non linear on purpose: 500 is the bright decorative fill, 600+ are the
// darkened stops that can legally carry text. `text-amber-600` appears 110
// times in existing markup and must pass AA, so 600 is dark, not bright.
const mustard = {
  50: '#FDF9EE',
  100: '#FAF0D4',
  200: '#F4E0A8',
  300: '#EBCB70',
  400: '#DDB03A',
  500: '#D4A017', // the accent fill. pairs with navy-900 text at 7.32:1
  600: '#8A630C', //  5.43:1 — mustard as text, or filled with white text
  700: '#6E4F0A', //  7.54:1
  800: '#573F08',
  900: '#3D2C06',
};

const danger = {
  50: '#FEF3F2',
  100: '#FEE4E2',
  200: '#FECDCA',
  300: '#FDA29B',
  400: '#F04438',
  500: '#D92D20',
  600: '#B42318', // 6.57:1 both directions
  700: '#912018',
  800: '#7A271A',
  900: '#55160C',
};

const success = {
  50: '#ECFDF3',
  100: '#D1FADF',
  200: '#A6F4C5',
  300: '#6CE9A6',
  400: '#32D583',
  500: '#12B76A',
  600: '#15803D', // 5.02:1
  700: '#116932',
  800: '#0C5327',
  900: '#08401E',
};

// Page background. A warm off white rather than the cool near white the
// shell used before — it sits on the same warm axis as the mustard accent,
// so the two agree instead of fighting. White cards still separate from it
// because they carry a navy-300 border.
const cream = {
  DEFAULT: '#F9F6EF',
  50: '#FCFAF6',
  100: '#F9F6EF',
  200: '#F2ECE0',
  300: '#E8DFCC',
};

// Tint only. Never a text colour, never placed adjacent to mustard —
// sky-300 and mustard-500 sit at 1.11:1 and will vibrate.
const sky = {
  50: '#F0F9FF',
  100: '#E0F2FE',
  200: '#BAE6FD',
  300: '#7DD3FC',
  400: '#38BDF8',
  500: '#0EA5E9',
  600: '#0284C7',
  700: '#0369A1',
  800: '#075985',
  900: '#0C4A6E',
};

export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // ── shadcn token bridge ──────────────────────────────────────────
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        // ── role names, prefer these ─────────────────────────────────────
        navy,
        mustard,
        danger,
        success,
        sky,
        cream,
        ink: neutral,

        // ── legacy remap ─────────────────────────────────────────────────
        // brand surfaces were red, the accent was amber, and blue/purple/
        // violet/indigo were scattered decoration. Folding them onto the
        // spine is what turns 16 competing families into one system.
        gray: neutral,
        slate: neutral,
        zinc: neutral,
        stone: neutral,

        red: navy, // 97.5% of red usage was brand, not error
        rose: navy,
        pink: navy,
        blue: navy,
        indigo: navy,
        purple: navy,
        violet: navy,
        fuchsia: navy,
        teal: navy,

        amber: mustard,
        yellow: mustard,
        orange: mustard,

        green: success,
        emerald: success,
        lime: success,

        cyan: sky,
      },

      fontFamily: {
        // Newsreader carries the headline layer. Every competitor in this
        // category is sans everywhere; a serif headline is the cheapest
        // available differentiator and reads as scholarship.
        display: ['Newsreader', 'Georgia', 'ui-serif', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },

      // ── Type scale ───────────────────────────────────────────────────
      // Six steps: 12 / 13 / 14 / 16 / 20 / 28, plus display sizes for
      // marketing pages. The dashboard was rendering twelve distinct sizes
      // on one screen, with 13, 15, 17 and 18px all heavily used — steps
      // too small to read as hierarchy but large enough to look untidy.
      //
      // The default Tailwind keys are overridden rather than extended, so
      // the ~1,450 existing `text-lg` / `text-xl` / `text-3xl` classes snap
      // onto the scale without touching the markup. Several keys land on
      // the same size deliberately; that is how a sprawling vocabulary
      // collapses.
      fontSize: {
        // named steps — prefer these in new code
        caption: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.04em' }],
        small: ['0.8125rem', { lineHeight: '1.5' }],
        body: ['0.875rem', { lineHeight: '1.55' }],
        'body-lg': ['1rem', { lineHeight: '1.6' }],
        h3: ['1rem', { lineHeight: '1.4', letterSpacing: '-0.005em' }],
        h2: ['1.25rem', { lineHeight: '1.3', letterSpacing: '-0.01em' }],
        h1: ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.015em' }],
        display: ['2.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],

        // legacy keys, remapped onto the same steps
        xs: ['0.75rem', { lineHeight: '1.4' }], //  12
        sm: ['0.8125rem', { lineHeight: '1.5' }], //  13
        base: ['0.875rem', { lineHeight: '1.55' }], //  14 — body copy
        lg: ['1rem', { lineHeight: '1.5' }], //  16 — card titles
        xl: ['1rem', { lineHeight: '1.5' }], //  16
        '2xl': ['1.25rem', { lineHeight: '1.3' }], //  20 — panel headings
        '3xl': ['1.5rem', { lineHeight: '1.25' }], //  24
        '4xl': ['1.75rem', { lineHeight: '1.2' }], //  28 — page headings
        '5xl': ['2rem', { lineHeight: '1.15' }], //  32
        '6xl': ['2.5rem', { lineHeight: '1.1' }], //  40 — marketing only
        '7xl': ['3rem', { lineHeight: '1.05' }], //  48 — marketing only
      },

      // Two radii, not six. Controls get `md`, containers get `lg`.
      borderRadius: {
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.875rem',
        xl: '0.875rem',
        '2xl': '0.875rem',
        '3xl': '1.25rem',
      },

      // Three elevations, not seven.
      boxShadow: {
        sm: '0 1px 2px 0 rgb(13 27 42 / 0.04), 0 0 0 1px rgb(13 27 42 / 0.05)',
        md: '0 2px 4px -1px rgb(13 27 42 / 0.06), 0 0 0 1px rgb(13 27 42 / 0.06)',
        lg: '0 12px 24px -8px rgb(13 27 42 / 0.12), 0 0 0 1px rgb(13 27 42 / 0.06)',
        xl: '0 12px 24px -8px rgb(13 27 42 / 0.12), 0 0 0 1px rgb(13 27 42 / 0.06)',
        '2xl': '0 12px 24px -8px rgb(13 27 42 / 0.12), 0 0 0 1px rgb(13 27 42 / 0.06)',
      },

      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
