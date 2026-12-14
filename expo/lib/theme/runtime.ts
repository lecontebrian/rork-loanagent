/**
 * Four review themes. Screens read these tokens at render time.
 * Backgrounds are only #000000 or #FFFFFF. Green is the accent.
 */
export type ColorScheme = 'light' | 'dark';
export type TextSizeSetting = 'small' | 'medium' | 'large';
export type ThemePreference = 'system' | ColorScheme | VisualThemeId;
export type VisualThemeId = 'emerald-glass' | 'obsidian-mono' | 'clean-white' | 'holo-lime';

export const VISUAL_THEMES: readonly VisualThemeId[] = [
  'emerald-glass',
  'obsidian-mono',
  'clean-white',
  'holo-lime',
];

export function isVisualTheme(value: string | null | undefined): value is VisualThemeId {
  return (
    value === 'emerald-glass' ||
    value === 'obsidian-mono' ||
    value === 'clean-white' ||
    value === 'holo-lime'
  );
}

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
  link: string;
  onPrimary: string;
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

export interface MotionProfile {
  durationScale: number;
  enterMs: number;
  staggerMs: number;
  enterX: number;
  enterY: number;
  pressScale: number;
  spring: boolean;
  tension: number;
  friction: number;
  ringMs: number;
  nav: 'fade' | 'fade_from_bottom' | 'slide_from_right' | 'none';
  navMs: number;
  glow: number;
}

interface ThemeMetrics {
  scheme: ColorScheme;
  typeScale: number;
  radius: number;
  space: number;
  tracking: number;
  fontFamily?: string;
  backdrop: string;
}

const GREEN = '#00A651';
const GREEN_GLOW = '#2BE07A';
const GREEN_PRESSED = '#007A3B';
const BLACK = '#000000';
const WHITE = '#FFFFFF';

const shadow = (
  color: string,
  opacity: number,
  radius: number,
  elevation: number,
  height = 2,
): ShadowStyle => ({
  shadowColor: color,
  shadowOffset: { width: 0, height },
  shadowOpacity: opacity,
  shadowRadius: radius,
  elevation,
});

function paletteFor(theme: VisualThemeId): Palette {
  const dark = theme !== 'clean-white';
  const holo = theme === 'holo-lime';
  const glass = theme === 'emerald-glass';
  const mono = theme === 'obsidian-mono';
  const text = dark ? WHITE : '#0A0A0A';
  const textSecondary = dark ? '#A9B4C4' : '#42484F';
  const textMuted = '#6E7681';
  const link = dark ? GREEN_GLOW : GREEN_PRESSED;
  const surface = glass
    ? 'rgba(255, 255, 255, 0.06)'
    : dark
      ? BLACK
      : WHITE;
  const border = holo
    ? 'rgba(43, 224, 122, 0.45)'
    : glass
      ? 'rgba(255, 255, 255, 0.10)'
      : dark
        ? '#24272B'
        : '#D9E4F5';
  const glow = holo ? 0.55 : glass ? 0.28 : 0;
  const cardShadow = dark
    ? shadow(holo || glass ? GREEN_GLOW : BLACK, glow, holo ? 18 : 14, holo ? 8 : 2, 0)
    : shadow('#0A0A0A', 0.06, 16, 2, 8);

  return {
    primary: GREEN,
    primaryDark: GREEN_PRESSED,
    primaryLight: GREEN_GLOW,
    primaryTint: dark ? 'rgba(43, 224, 122, 0.14)' : 'rgba(0, 166, 81, 0.10)',
    secondary: dark ? '#2BC4DC' : '#0F8094',
    secondaryDark: '#0F8094',
    secondaryLight: '#2BC4DC',
    secondaryTint: dark ? '#061B1F' : '#E6F8FB',
    accent: dark ? '#A78BFA' : '#6D4FE0',
    accentDark: '#6D4FE0',
    accentLight: '#A78BFA',
    accentTint: dark ? '#171323' : '#F4F1FE',
    success: GREEN,
    successLight: dark ? 'rgba(0, 166, 81, 0.16)' : 'rgba(0, 166, 81, 0.10)',
    warning: dark ? '#F5B83D' : '#8A5A00',
    warningLight: dark ? '#221A09' : '#FEF6E8',
    error: dark ? '#FF5C6C' : '#C2273A',
    errorLight: dark ? '#240D0F' : '#FFEBED',
    info: dark ? '#2BC4DC' : '#0F8094',
    infoLight: dark ? '#061B1F' : '#E6F8FB',
    background: dark ? BLACK : WHITE,
    backgroundElevated: dark ? BLACK : WHITE,
    surface,
    surfaceLight: glass ? 'rgba(255, 255, 255, 0.09)' : surface,
    surfaceSecondary: glass ? 'rgba(255, 255, 255, 0.04)' : surface,
    surfaceTertiary: mono ? '#141618' : glass ? 'rgba(255, 255, 255, 0.12)' : surface,
    text,
    textSecondary,
    textTertiary: textMuted,
    textQuaternary: dark ? '#42484F' : '#A9B4C4',
    border,
    borderLight: dark ? 'rgba(255, 255, 255, 0.08)' : '#EDEFF2',
    borderSecondary: dark ? '#24272B' : '#D9E4F5',
    white: WHITE,
    black: BLACK,
    link,
    onPrimary: BLACK,
    overlay: dark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(10, 10, 10, 0.4)',
    overlayLight: dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(10, 10, 10, 0.06)',
    overlayHeavy: 'rgba(0, 0, 0, 0.72)',
    appleGreen: GREEN,
    appleGreenDark: GREEN_PRESSED,
    appleGreenLight: dark ? 'rgba(43, 224, 122, 0.16)' : 'rgba(0, 166, 81, 0.12)',
    creditExcellent: GREEN,
    creditGood: dark ? GREEN_GLOW : GREEN_PRESSED,
    creditFair: dark ? '#F5B83D' : '#8A5A00',
    creditPoor: dark ? '#FF5C6C' : '#C2273A',
    demoBackground: dark ? '#141618' : '#F7F7F7',
    demoText: dark ? '#A9B4C4' : '#42484F',
    demoBorder: border,
    gradients: {
      primary: [GREEN, GREEN_PRESSED],
      secondary: [dark ? '#2BC4DC' : '#0F8094', dark ? '#0F8094' : '#2BC4DC'],
      accent: [dark ? '#A78BFA' : '#6D4FE0', dark ? '#6D4FE0' : '#A78BFA'],
      dark: [dark ? BLACK : WHITE, dark ? BLACK : WHITE],
      premium: [GREEN, dark ? '#A78BFA' : '#6D4FE0'],
      ocean: [dark ? '#2BC4DC' : '#0F8094', GREEN],
      sunset: [dark ? '#F5B83D' : '#8A5A00', dark ? '#FF5C6C' : '#C2273A'],
      hero: [dark ? BLACK : WHITE, dark ? BLACK : WHITE],
      modern: [GREEN, dark ? GREEN_GLOW : GREEN_PRESSED, dark ? '#2BC4DC' : '#0F8094'],
      apple: [GREEN, GREEN_GLOW],
    },
    shadow: cardShadow,
    shadowMedium: dark
      ? shadow(holo ? GREEN_GLOW : BLACK, holo ? 0.4 : glass ? 0.22 : 0, holo ? 22 : 18, holo ? 10 : 3)
      : shadow('#0A0A0A', 0.08, 20, 3, 10),
    shadowStrong: dark
      ? shadow(GREEN_GLOW, holo ? 0.65 : glass ? 0.35 : 0, holo ? 28 : 24, holo ? 12 : 4)
      : shadow('#0A0A0A', 0.1, 24, 4, 12),
    glassBackground: surface,
    glassBorder: border,
  };
}

const METRICS: Record<VisualThemeId, ThemeMetrics> = {
  'emerald-glass': {
    scheme: 'dark',
    typeScale: 1,
    radius: 1.18,
    space: 1.08,
    tracking: -0.15,
    backdrop: 'blur(16px)',
  },
  'obsidian-mono': {
    scheme: 'dark',
    typeScale: 0.94,
    radius: 1,
    space: 0.9,
    tracking: 0.7,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    backdrop: 'none',
  },
  'clean-white': {
    scheme: 'light',
    typeScale: 1.04,
    radius: 1.08,
    space: 1.14,
    tracking: 0,
    backdrop: 'none',
  },
  'holo-lime': {
    scheme: 'dark',
    typeScale: 1.06,
    radius: 1.04,
    space: 1,
    tracking: 0.85,
    backdrop: 'none',
  },
};

const MOTION: Record<VisualThemeId, MotionProfile> = {
  'emerald-glass': {
    durationScale: 1.05,
    enterMs: 560,
    staggerMs: 72,
    enterX: 0,
    enterY: 18,
    pressScale: 0.985,
    spring: false,
    tension: 48,
    friction: 12,
    ringMs: 980,
    nav: 'fade_from_bottom',
    navMs: 420,
    glow: 0.35,
  },
  'obsidian-mono': {
    durationScale: 0.42,
    enterMs: 160,
    staggerMs: 26,
    enterX: 0,
    enterY: 0,
    pressScale: 1,
    spring: false,
    tension: 90,
    friction: 16,
    ringMs: 240,
    nav: 'fade',
    navMs: 140,
    glow: 0,
  },
  'clean-white': {
    durationScale: 1.3,
    enterMs: 700,
    staggerMs: 96,
    enterX: 0,
    enterY: 8,
    pressScale: 0.992,
    spring: false,
    tension: 36,
    friction: 14,
    ringMs: 1200,
    nav: 'fade',
    navMs: 480,
    glow: 0,
  },
  'holo-lime': {
    durationScale: 0.7,
    enterMs: 280,
    staggerMs: 36,
    enterX: 26,
    enterY: 0,
    pressScale: 0.94,
    spring: true,
    tension: 190,
    friction: 8,
    ringMs: 460,
    nav: 'slide_from_right',
    navMs: 240,
    glow: 0.7,
  },
};

const PALETTES: Record<VisualThemeId, Palette> = {
  'emerald-glass': paletteFor('emerald-glass'),
  'obsidian-mono': paletteFor('obsidian-mono'),
  'clean-white': paletteFor('clean-white'),
  'holo-lime': paletteFor('holo-lime'),
};

export const darkPalette = PALETTES['emerald-glass'];
export const lightPalette = PALETTES['clean-white'];

type ThemeState = {
  theme: VisualThemeId;
  textScale: number;
  reduced: boolean;
};

let state: ThemeState = { theme: 'emerald-glass', textScale: 1, reduced: false };

export function getVisualTheme(): VisualThemeId {
  return state.theme;
}

export function getScheme(): ColorScheme {
  return METRICS[state.theme].scheme;
}

export function getTextScale(): number {
  return state.textScale;
}

export function getReducedMotion(): boolean {
  return state.reduced;
}

export function getPalette(): Palette {
  return PALETTES[state.theme];
}

export function getMotion(): MotionProfile {
  if (state.reduced) {
    return {
      ...MOTION[state.theme],
      durationScale: 0,
      enterMs: 0,
      staggerMs: 0,
      enterX: 0,
      enterY: 0,
      pressScale: 1,
      spring: false,
      ringMs: 0,
      nav: 'none',
      navMs: 0,
      glow: 0,
    };
  }
  return MOTION[state.theme];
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
  if (preference === 'light' || preference === 'clean-white') return 'light';
  if (preference === 'dark' || preference === 'emerald-glass' || preference === 'obsidian-mono' || preference === 'holo-lime') {
    return 'dark';
  }
  return system === 'light' ? 'light' : 'dark';
}

export function resolveVisualTheme(
  _preference?: ThemePreference,
  _system?: ColorScheme | null,
): VisualThemeId {
  return 'emerald-glass';
}

export function scaleFont(size: number): number {
  return Math.round(size * state.textScale * METRICS[state.theme].typeScale * 100) / 100;
}

export function themeRadius(size: number): number {
  if (size >= 100 || size >= 40 || size <= 3) return size;
  if (state.theme === 'obsidian-mono') return Math.min(size, 2);
  return Math.round(size * METRICS[state.theme].radius);
}

export function themeSpace(size: number): number {
  if (size <= 1) return size;
  return Math.round(size * METRICS[state.theme].space);
}

export function themeTracking(size: number): number {
  return Math.round((size + METRICS[state.theme].tracking) * 100) / 100;
}

export function themeWeight(weight: string | number): string {
  const value = String(weight);
  if (state.theme === 'obsidian-mono') {
    if (value === '800' || value === '900' || value === 'bold' || value === '700') return '500';
    if (value === '600') return '500';
    return '400';
  }
  if (state.theme === 'clean-white') {
    if (value === '900' || value === '800') return '700';
    return value;
  }
  if (state.theme === 'holo-lime') {
    if (value === '400' || value === 'normal' || value === '500') return '600';
    if (value === '600') return '700';
    return value;
  }
  return value;
}

export function themeDuration(ms: number): number {
  if (state.reduced) return 0;
  return Math.max(0, Math.round(ms * MOTION[state.theme].durationScale));
}

export function themeFont(): string | undefined {
  return METRICS[state.theme].fontFamily;
}

export function themeCase(fontSize: number): 'uppercase' | 'none' {
  if (state.theme === 'holo-lime' && fontSize <= 13) return 'uppercase';
  if (state.theme === 'obsidian-mono' && fontSize <= 12) return 'uppercase';
  return 'none';
}

export function themeBackdrop(): string {
  return METRICS[state.theme].backdrop;
}

/** Obsidian keeps green for buttons and rings. Icons go monochrome. */
export function iconTone(color: string): string {
  if (state.theme !== 'obsidian-mono') return color;
  const palette = getPalette();
  if (color === palette.primary || color === palette.primaryLight || color === palette.link) {
    return palette.text;
  }
  return color;
}

export function themeLabel(theme: VisualThemeId): string {
  if (theme === 'emerald-glass') return 'Emerald Glass';
  if (theme === 'obsidian-mono') return 'Obsidian Mono';
  if (theme === 'clean-white') return 'Clean White';
  return 'Holo Lime';
}

export function applyAppearance(
  themeOrScheme: ThemePreference | ColorScheme,
  textScale: number,
  reduced = false,
): void {
  state = {
    theme: 'emerald-glass',
    textScale,
    reduced,
  };
}

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  applyAppearance('emerald-glass', 1, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
