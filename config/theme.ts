// Modern Finance-Inspired Theme for Health App
// Clean typography, emerald/teal gradients for trust, high contrast

export const colors = {
  // Primary - Emerald/Teal for trust and health
  primary: {
    emerald: '#10b981',
    teal: '#14b8a6',
    mint: '#6ee7b7',
    dark: '#059669',
  },
  
  // Gradients
  gradients: {
    primary: ['#10b981', '#14b8a6'],
    success: ['#10b981', '#34d399'],
    info: ['#14b8a6', '#2dd4bf'],
    warm: ['#f59e0b', '#f97316'],
    cool: ['#3b82f6', '#8b5cf6'],
  },
  
  // Backgrounds
  background: {
    primary: '#0a0a0a',
    secondary: '#1a1a1a',
    card: 'rgba(255, 255, 255, 0.05)',
    elevated: 'rgba(255, 255, 255, 0.08)',
  },
  
  // Text
  text: {
    primary: '#ffffff',
    secondary: 'rgba(255, 255, 255, 0.85)',
    tertiary: 'rgba(255, 255, 255, 0.6)',
    muted: 'rgba(255, 255, 255, 0.4)',
  },
  
  // Status
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
  
  // Borders
  border: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.2)',
    accent: 'rgba(16, 185, 129, 0.3)',
  },
};

export const typography = {
  // Font sizes
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  
  // Font weights
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  // Line heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  emerald: {
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const animations = {
  // Timing
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  
  // Spring configs
  spring: {
    gentle: { tension: 50, friction: 8 },
    bouncy: { tension: 100, friction: 7 },
    stiff: { tension: 200, friction: 10 },
  },
};

export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
};
