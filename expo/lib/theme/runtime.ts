/**
 * Live theme state. Style values read this at render time so light/dark
 * and text size apply across screens that use the shared color tokens.
 */
export type ColorScheme = 'light' | 'dark';
export type TextSizeSetting = 'small' | 'medium' | 'large';
export type ThemePreference = 'system' | ColorScheme;

export interface ShadowStyle {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
}

export interface Palette {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryTint: string;
  secondary: string;
  secondaryDark: string;
  secondaryLight: string;
  secondaryTint: string;
  accent: string;
  accentDark: string;
  accentLight: string;
  accentTint: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  info: string;
  infoLight: string;
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceLight: string;
  surfaceSecondary: string;
  surfaceTertiary: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  textQuaternary: string;
  border: string;
  borderLight: string;
  borderSecondary: string;
  white: string;
  black: string;
  overlay: string;
  overlayLight: string;
  overlayHeavy: string;
  appleGreen: string;
  appleGreenDark: string;
  appleGreenLight: string;
  creditExcellent: string;
  creditGood: string;
  creditFair: string;
  creditPoor: string;
  demoBackground: string;
  demoText: string;
  demoBorder: string;
  gradients: {
    primary: readonly [string, string];
    secondary: readonly [string, string];
    accent: readonly [string, string];
    dark: readonly [string, string];
    premium: readonly [string, string];
    ocean: readonly [string, string];
    sunset: readonly [string, string];
    hero: readonly [string, string];
    modern: readonly [string, string, string];
    apple: readonly [string, string];
  };
  shadow: ShadowStyle;
  shadowMedium: ShadowStyle;
  shadowStrong: ShadowStyle;
  glassBackground: string;
  glassBorder: string;
}

const brand = {
  primary: '#19c534',
  primaryDark: '#15a82b',
  primaryLight: '#3dd657',
  secondary: '#1D9BF0',
  secondaryDark: '#1A8CD8',
  secondaryLight: '#4DB8FF',
  accent: '#FFD400',
  accentDark: '#E6BE00',
  accentLight: '#FFE34D',
  success: '#19c534',
  warning: '#FFD400',
  error: '#F4212E',
  info: '#1D9BF0',
  white: '#FFFFFF',
  black: '#000000',
  creditExcellent: '#19c534',
  creditGood: '#3dd657',
  creditFair: '#FFD400',
  creditPoor: '#F4212E',
  gradients: {
    primary: ['#19c534', '#15a82b'] as const,
    secondary: ['#1D9BF0', '#1A8CD8'] as const,
    accent: ['#FFD400', '#E6BE00'] as const,
    premium: ['#19c534', '#1D9BF0'] as const,
    ocean: ['#1D9BF0', '#4DB8FF'] as const,
    sunset: ['#FFD400', '#F4212E'] as const,
    modern: ['#19c534', '#1D9BF0', '#FFD400'] as const,
    apple: ['#19c534', '#3dd657'] as const,
  },
};

export const darkPalette: Palette = {
  ...brand,
  primaryTint: 'rgba(25, 197, 52, 0.1)',
  secondaryTint: 'rgba(29, 155, 240, 0.1)',
  accentTint: 'rgba(255, 212, 0, 0.1)',
  successLight: 'rgba(25, 197, 52, 0.15)',
  warningLight: 'rgba(255, 212, 0, 0.15)',
  errorLight: 'rgba(244, 33, 46, 0.15)',
  infoLight: 'rgba(29, 155, 240, 0.12)',
  background: '#000000',
  backgroundElevated: '#16181C',
  surface: '#16181C',
  surfaceLight: '#1C1F26',
  surfaceSecondary: '#202327',
  surfaceTertiary: '#2F3336',
  text: '#E7E9EA',
  textSecondary: '#71767B',
  textTertiary: '#545A60',
  textQuaternary: '#3E4347',
  border: '#2F3336',
  borderLight: '#202327',
  borderSecondary: '#3E4347',
  overlay: 'rgba(91, 112, 131, 0.4)',
  overlayLight: 'rgba(91, 112, 131, 0.2)',
  overlayHeavy: 'rgba(0, 0, 0, 0.8)',
  appleGreen: '#19c534',
  appleGreenDark: '#15a82b',
  appleGreenLight: '#E7F9F0',
  demoBackground: '#3A3008',
  demoText: '#FFE7A3',
  demoBorder: '#A68412',
  gradients: {
    ...brand.gradients,
    dark: ['#000000', '#16181C'],
    hero: ['#000000', '#16181C'],
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 1,
  },
  shadowMedium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 3,
  },
  shadowStrong: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  glassBackground: 'rgba(22, 24, 28, 0.72)',
  glassBorder: 'rgba(47, 51, 54, 0.5)',
};

export const lightPalette: Palette = {
  ...brand,
  primaryDark: '#128224',
  primaryTint: 'rgba(25, 197, 52, 0.12)',
  secondaryTint: 'rgba(29, 155, 240, 0.12)',
  accentTint: 'rgba(255, 212, 0, 0.2)',
  successLight: 'rgba(25, 197, 52, 0.12)',
  warningLight: 'rgba(255, 212, 0, 0.28)',
  errorLight: 'rgba(244, 33, 46, 0.1)',
  infoLight: 'rgba(29, 155, 240, 0.1)',
  background: '#F4F6F8',
  backgroundElevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceLight: '#F7F8FA',
  surfaceSecondary: '#EEF1F4',
  surfaceTertiary: '#E2E6EB',
  text: '#0F1419',
  textSecondary: '#536471',
  textTertiary: '#5C6770',
  textQuaternary: '#6E767D',
  border: '#D7DDE3',
  borderLight: '#E8EDF1',
  borderSecondary: '#C5CED6',
  overlay: 'rgba(15, 20, 25, 0.4)',
  overlayLight: 'rgba(15, 20, 25, 0.12)',
  overlayHeavy: 'rgba(15, 20, 25, 0.72)',
  appleGreen: '#19c534',
  appleGreenDark: '#128224',
  appleGreenLight: '#E7F9F0',
  demoBackground: '#FFF6D6',
  demoText: '#3D2E00',
  demoBorder: '#C4A000',
  gradients: {
    ...brand.gradients,
    dark: ['#F4F6F8', '#FFFFFF'],
    hero: ['#F4F6F8', '#FFFFFF'],
  },
  shadow: {
    shadowColor: '#0F1419',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  shadowMedium: {
    shadowColor: '#0F1419',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  shadowStrong: {
    shadowColor: '#0F1419',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  glassBackground: 'rgba(255, 255, 255, 0.9)',
  glassBorder: 'rgba(15, 20, 25, 0.08)',
};

type ThemeState = {
  scheme: ColorScheme;
  textScale: number;
};

let state: ThemeState = { scheme: 'dark', textScale: 1 };

export function getScheme(): ColorScheme {
  return state.scheme;
}

export function getTextScale(): number {
  return state.textScale;
}

export function getPalette(): Palette {
  return state.scheme === 'light' ? lightPalette : darkPalette;
}

export function textScaleFor(size: TextSizeSetting): number {
  if (size === 'small') return 0.9;
  if (size === 'large') return 1.2;
  return 1;
}

export function resolveScheme(
  preference: ThemePreference,
  system: ColorScheme | null | undefined,
): ColorScheme {
  if (preference === 'light' || preference === 'dark') return preference;
  return system === 'light' ? 'light' : 'dark';
}

/** Scales an authored font size or line height by the in-app text size. */
export function scaleFont(size: number): number {
  return Math.round(size * state.textScale * 100) / 100;
}

export function applyAppearance(scheme: ColorScheme, textScale: number): void {
  state = { scheme, textScale };
}
