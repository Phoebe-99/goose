export const Colors = {
  // Core backgrounds — matte black family
  background: '#0A0A0A',
  surface: '#141414',
  card: '#1C1A18',
  elevated: '#242018',
  overlay: 'rgba(0, 0, 0, 0.82)',

  // Champagne gold palette
  gold: '#C9A84C',
  goldLight: '#E2C57A',
  goldDim: '#957835',
  goldMuted: '#6B5830',
  goldSubtle: '#261E0A',
  goldBorder: 'rgba(201, 168, 76, 0.25)',

  // Text
  textPrimary: '#F5F0E8',
  textSecondary: '#9A8A78',
  textMuted: '#5A5048',
  textDisabled: '#352E28',

  // Card categories
  service: '#4A9B72',
  serviceLight: '#72BB95',
  serviceDim: '#1A3828',
  serviceBorder: 'rgba(74, 155, 114, 0.3)',

  intimacy: '#9B4A6F',
  intimacyLight: '#BF7A97',
  intimacyDim: '#381828',
  intimacyBorder: 'rgba(155, 74, 111, 0.3)',

  // Semantic
  error: '#CF6679',
  errorDim: '#3A1520',
  success: '#4A9B72',
  divider: '#2A2318',
  redeemed: '#5A5248',
} as const;

export const Typography = {
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 38,
    '5xl': 48,
  },
  weights: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
} as const;

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  full: 9999,
} as const;

export const Shadows = {
  gold: {
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  goldSubtle: {
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 16,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
} as const;
