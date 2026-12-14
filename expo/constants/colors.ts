import { getPalette, type Palette } from '@/lib/theme/runtime';

function livePalette(): Palette {
  const target = {} as Palette;
  (Object.keys(getPalette()) as (keyof Palette)[]).forEach((key) => {
    Object.defineProperty(target, key, {
      enumerable: true,
      get: () => getPalette()[key],
    });
  });
  return target;
}

/**
 * Color tokens. Each property reads the active palette, so a theme change
 * shows up on the next render. Style objects that mention these tokens are
 * rewritten to re-read them (see babel-plugin-theme.js).
 */
const colors = livePalette();

export default colors;
