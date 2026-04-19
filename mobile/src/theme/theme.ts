import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryLight: '#A5B4FC',
  accent: '#EC4899',
  accentDark: '#DB2777',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#0EA5E9',

  bg: '#F5F6FB',
  bgAlt: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F3F4F8',

  text: '#0F172A',
  textMuted: '#475569',
  textSubtle: '#94A3B8',
  textOnPrimary: '#FFFFFF',

  border: '#E2E8F0',
  borderMuted: '#EEF2F7',
  divider: '#F1F5F9',

  overlay: 'rgba(15, 23, 42, 0.35)',

  gradientStart: '#6366F1',
  gradientMid: '#7C3AED',
  gradientEnd: '#EC4899',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 32,
    fontWeight: '800' as TextStyle['fontWeight'],
    letterSpacing: -0.5,
    color: colors.text,
  },
  h1: {
    fontSize: 26,
    fontWeight: '800' as TextStyle['fontWeight'],
    letterSpacing: -0.3,
    color: colors.text,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700' as TextStyle['fontWeight'],
    color: colors.text,
  },
  h3: {
    fontSize: 17,
    fontWeight: '700' as TextStyle['fontWeight'],
    color: colors.text,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as TextStyle['fontWeight'],
    color: colors.text,
    lineHeight: 21,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: '600' as TextStyle['fontWeight'],
    color: colors.text,
  },
  small: {
    fontSize: 13,
    fontWeight: '400' as TextStyle['fontWeight'],
    color: colors.textMuted,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as TextStyle['fontWeight'],
    color: colors.textSubtle,
    letterSpacing: 0.2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700' as TextStyle['fontWeight'],
    color: colors.textMuted,
    textTransform: 'uppercase' as TextStyle['textTransform'],
    letterSpacing: 1,
  },
} as const;

type Shadow = ViewStyle;

export const shadow: Record<'sm' | 'md' | 'lg' | 'xl', Shadow> =
  Platform.OS === 'web'
    ? {
        sm: { boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)' } as Shadow,
        md: { boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)' } as Shadow,
        lg: { boxShadow: '0 12px 28px rgba(15, 23, 42, 0.12)' } as Shadow,
        xl: { boxShadow: '0 24px 60px rgba(79, 70, 229, 0.25)' } as Shadow,
      }
    : {
        sm: {
          shadowColor: '#0F172A',
          shadowOpacity: 0.06,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1,
        },
        md: {
          shadowColor: '#0F172A',
          shadowOpacity: 0.08,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3,
        },
        lg: {
          shadowColor: '#0F172A',
          shadowOpacity: 0.12,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
        },
        xl: {
          shadowColor: '#4F46E5',
          shadowOpacity: 0.25,
          shadowRadius: 28,
          shadowOffset: { width: 0, height: 14 },
          elevation: 10,
        },
      };

export const gradients = {
  brand: [colors.gradientStart, colors.gradientMid, colors.gradientEnd] as const,
  brandSoft: ['#EEF2FF', '#FCE7F3'] as const,
  sunset: ['#F97316', '#EC4899'] as const,
  ocean: ['#0EA5E9', '#6366F1'] as const,
};

export const theme = { colors, spacing, radius, typography, shadow, gradients };

export type AppTheme = typeof theme;
