// src/lib/theme.ts
import { useColorScheme, Platform, StatusBar } from 'react-native';

export const palette = {
  indigo50:  '#EEF2FF',
  indigo100: '#E0E7FF',
  indigo200: '#C7D2FE',
  indigo500: '#6366F1',
  indigo600: '#4F46E5', // Primary Branding
  indigo700: '#4338CA',
  indigo900: '#1E1B4B',
  gray50:    '#F9FAFB',
  gray100:   '#F3F4F6',
  gray200:   '#E5E7EB',
  gray300:   '#D1D5DB',
  gray400:   '#9CA3AF',
  gray500:   '#6B7280',
  gray600:   '#4B5563',
  gray700:   '#374151',
  gray800:   '#1F2937',
  gray900:   '#111827',
  zinc900:   '#0B0E14', // Deep Background
  zinc800:   '#14171F', // Surface
  zinc700:   '#1E222B', // Surface Elevated
  red500:    '#EF4444',
  green500:  '#22C55E',
  amber500:  '#F59E0B',
  white:     '#FFFFFF',
  black:     '#000000',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius  = { sm: 6, md: 10, lg: 14, xl: 20, full: 9999 } as const;

export const font = {
  regular:  'Inter-Regular',
  medium:   'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold:     'Inter-Bold',
} as const;

export const textStyles = {
  h1:        { fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  h2:        { fontSize: 22, lineHeight: 30, letterSpacing: -0.3 },
  h3:        { fontSize: 18, lineHeight: 26 },
  h4:        { fontSize: 16, lineHeight: 24 },
  body:      { fontSize: 16, lineHeight: 24 },
  bodySmall: { fontSize: 14, lineHeight: 20 },
  caption:   { fontSize: 12, lineHeight: 16 },
  label:     { fontSize: 13, lineHeight: 18 },
} as const;

export const shadow = {
  sm: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
    android: { elevation: 2 },
  }),
  md: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.09, shadowRadius: 8 },
    android: { elevation: 4 },
  }),
  lg: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.13, shadowRadius: 16 },
    android: { elevation: 8 },
  }),
} as const;

export function useTheme() {
  const scheme = useColorScheme();
  const dark   = true; // Force dark mode for "Digital Atelier" theme as per Stitch designs

  const topInset = Platform.OS === 'android'
    ? (StatusBar.currentHeight ?? 24) + 8
    : 60;

  return {
    dark,
    spacing,
    radius,
    font,
    shadow,
    textStyles,
    topInset,
    bottomInset: Platform.OS === 'ios' ? 34 : 12,
    colors: {
      primary:       palette.indigo600,
      primaryLight:  'rgba(79, 70, 229, 0.12)',
      primaryDark:   palette.indigo700,
      primaryText:   palette.indigo200,
      danger:        palette.red500,
      dangerLight:   'rgba(239, 68, 68, 0.12)',
      success:       palette.green500,
      successLight:  'rgba(34, 197, 94, 0.12)',
      warning:       palette.amber500,
      warningLight:  'rgba(245, 158, 11, 0.12)',
      surface:       palette.zinc800,
      surfaceAlt:    palette.zinc700,
      surfaceElevated: '#1A1D26',
      background:    palette.zinc900,
      text:          '#F8FAFC',
      textSecondary: '#94A3B8',
      textMuted:     '#475569',
      border:        'rgba(255, 255, 255, 0.08)',
      borderFocus:   palette.indigo500,
      tabBar:        '#0B0E14',
      overlay:       'rgba(0,0,0,0.7)',
    },
  };
}

export type Theme = ReturnType<typeof useTheme>;
