import { useEffect } from 'react';
import { Appearance, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useProduct } from '@/contexts/ProductContext';
import {
  applyAppearance,
  getPalette,
  resolveScheme,
  textScaleFor,
} from '@/lib/theme/runtime';

export default function ThemeBridge({ children }: { children: React.ReactNode }) {
  const { preferences } = useProduct();
  const system = useColorScheme();
  const scheme = resolveScheme(preferences.theme, system === 'light' ? 'light' : system === 'dark' ? 'dark' : null);
  const textScale = textScaleFor(preferences.textSize);

  applyAppearance(scheme, textScale);
  const palette = getPalette();

  useEffect(() => {
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(scheme);
    }
    SystemUI.setBackgroundColorAsync(palette.background).catch(() => {});
  }, [scheme, palette.background]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </View>
  );
}
