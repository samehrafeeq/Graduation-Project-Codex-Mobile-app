export const Colors = {
  // Primary palette
  primary: '#6C63FF',
  primaryDark: '#4A44CC',
  primaryLight: '#8B85FF',
  primaryGlow: 'rgba(108, 99, 255, 0.15)',

  // Secondary
  secondary: '#FF6584',
  secondaryLight: '#FF85A0',

  // Accent
  accent: '#43E97B',
  accentDark: '#2FC56A',

  // Backgrounds (Dark Mode first)
  background: '#0F0F1A',
  backgroundSecondary: '#1A1A2E',
  backgroundCard: '#16213E',
  backgroundModal: '#1E1E35',
  surface: '#252542',
  surfaceLight: '#2E2E50',

  // Text
  text: '#FFFFFF',
  textSecondary: '#A0A0C0',
  textMuted: '#606080',
  textInverse: '#0F0F1A',

  // Status
  success: '#43E97B',
  successBg: 'rgba(67, 233, 123, 0.15)',
  warning: '#FFB800',
  warningBg: 'rgba(255, 184, 0, 0.15)',
  error: '#FF4D6A',
  errorBg: 'rgba(255, 77, 106, 0.15)',
  info: '#4FC3F7',
  infoBg: 'rgba(79, 195, 247, 0.15)',

  // Borders
  border: 'rgba(255,255,255,0.08)',
  borderActive: 'rgba(108, 99, 255, 0.5)',

  // Gradients
  gradientPrimary: ['#6C63FF', '#4A44CC'] as string[],
  gradientSecondary: ['#FF6584', '#FF8C6C'] as string[],
  gradientSuccess: ['#43E97B', '#38F9D7'] as string[],
  gradientCard: ['#1A1A2E', '#16213E'] as string[],
  gradientHero: ['#0F0F1A', '#1A1A2E', '#16213E'] as string[],

  // Overlay
  overlay: 'rgba(0,0,0,0.6)',
  overlayLight: 'rgba(0,0,0,0.3)',

  // Neutral
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Tab bar
  tabActive: '#6C63FF',
  tabInactive: '#606080',
  tabBackground: '#1A1A2E',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 38,
};

export const Shadow = {
  sm: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  lg: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
};
