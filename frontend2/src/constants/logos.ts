// Centralized logo configuration
// Update these paths to match your actual logo files

export const LOGO_PATHS = {
  // Tiled mark. Self contained, so it reads on light and dark alike.
  SVG: '/logo.svg',

  // Transparent variant for dark surfaces such as the dashboard rail.
  MARK: '/logo-mark.svg',

  // The white variant is now the transparent vector mark.
  WHITE: '/logo-mark.svg',

  // Legacy raster parts. Superseded by the vector mark above, kept only
  // because the V2 and V3 screens still reference them directly.
  LEFT: '/logo-left.png',
  RIGHT: '/logo-right.png',
  FULL: '/logo.png',

  // Fallback for when images fail to load
  FALLBACK_GRADIENT: 'researo-gradient',
  FALLBACK_TEXT: 'Re'
} as const;

// Logo size configurations
export const LOGO_SIZES = {
  sm: { container: 'w-8 h-8', text: 'text-lg', height: 'h-8' },
  md: { container: 'w-10 h-10', text: 'text-xl', height: 'h-10' },
  lg: { container: 'w-12 h-12', text: 'text-2xl', height: 'h-12' },
  xl: { container: 'w-16 h-16', text: 'text-3xl', height: 'h-16' }
} as const;