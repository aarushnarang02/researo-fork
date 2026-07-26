// Centralized logo configuration
// Update these paths to match your actual logo files

export const LOGO_PATHS = {
  // SVG logo (preferred)
  SVG: '/logo.svg',

  // Main logo parts (like homepage)
  LEFT: '/logo-left.png',
  RIGHT: '/logo-right.png',

  // Full logos
  FULL: '/logo.png',
  WHITE: '/White.png',

  // Fallback colors for when images fail to load
  FALLBACK_GRADIENT: 'researo-gradient',
  FALLBACK_TEXT: 'R'
} as const;

// Logo size configurations
export const LOGO_SIZES = {
  sm: { container: 'w-8 h-8', text: 'text-lg', height: 'h-8' },
  md: { container: 'w-10 h-10', text: 'text-xl', height: 'h-10' },
  lg: { container: 'w-12 h-12', text: 'text-2xl', height: 'h-12' },
  xl: { container: 'w-16 h-16', text: 'text-3xl', height: 'h-16' }
} as const;