import { Platform } from 'react-native';

export const SPACE = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
} as const;

export const RADIUS = {
  control: 8,
  card: 12,
  panel: 16,
} as const;

export interface ThemePalette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  ready: string;
  readySoft: string;
  amber: string;
  amberSoft: string;
  inkDark: string;
}

export const LIGHT_PALETTE: ThemePalette = {
  bg: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F3F5',
  border: 'rgba(17, 24, 39, 0.10)',
  textPrimary: '#111827',
  textSecondary: '#374151',
  textMuted: '#6B7280',
  accent: '#B91C1C',
  accentText: '#FFFFFF',
  accentSoft: '#FEE2E2',
  ready: '#15803D',
  readySoft: '#DCFCE7',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  inkDark: '#111827',
};

export const HIGH_CONTRAST_PALETTE: ThemePalette = {
  bg: '#000000',
  surface: '#0B0B0C',
  surfaceAlt: '#161618',
  border: 'rgba(255, 255, 255, 0.45)',
  textPrimary: '#FDE047',
  textSecondary: '#FFFFFF',
  textMuted: '#D1D5DB',
  accent: '#FDE047',
  accentText: '#000000',
  accentSoft: '#292200',
  ready: '#4ADE80',
  readySoft: '#052E16',
  amber: '#FACC15',
  amberSoft: '#2D2000',
  inkDark: '#FFFFFF',
};

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});
