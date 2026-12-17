const palette = {
  indigo50: '#EEF2FF',
  indigo100: '#E0E7FF',
  indigo600: '#4F46E5',
  indigo700: '#4338CA',

  gray50: '#F9FAFB',
  gray100: '#F2F4F7',
  gray200: '#E4E7EC',
  gray300: '#D0D5DD',
  gray400: '#98A2B3',
  gray600: '#475467',
  gray900: '#101828',

  white: '#FFFFFF',

  emerald50: '#ECFDF5',
  emerald600: '#059669',

  orange50: '#FFF7ED',
  orange500: '#F97316',

  rose50: '#FFF1F2',
  rose600: '#E11D48',
} as const;

export const colors = {
  primary: palette.indigo600,
  primaryPressed: palette.indigo700,
  primarySoft: palette.indigo50,
  primaryBorder: palette.indigo100,

  background: palette.gray50,
  surface: palette.white,
  surfaceMuted: palette.gray100,
  surfaceSunken: palette.gray50,

  textPrimary: palette.gray900,
  textSecondary: palette.gray600,
  textMuted: palette.gray400,
  textInverse: palette.white,

  border: palette.gray200,
  borderStrong: palette.gray300,

  success: palette.emerald600,
  successSoft: palette.emerald50,

  streak: palette.orange500,
  streakSoft: palette.orange50,

  danger: palette.rose600,
  dangerSoft: palette.rose50,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const fontSize = {
  caption: 12,
  body: 14,
  bodyLg: 16,
  title: 18,
  heading: 22,
  display: 28,
  hero: 36,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const motion = {
  fast: 140,
  base: 220,
  slow: 360,
} as const;

export const shadows = {
  subtle: {
    shadowColor: palette.gray900,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  card: {
    shadowColor: palette.gray900,
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  raised: {
    shadowColor: palette.gray900,
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
};
