import { useEffect, useState } from 'react';
import { AccessibilityInfo, Appearance, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useProduct } from '@/contexts/ProductContext';
import { applyAppearance, getMotion, getPalette, textScaleFor } from '@/lib/theme/runtime';

function hoverCss(): string {
  const motion = getMotion();
  return `[role="button"]{transition:transform ${motion.navMs}ms ease, box-shadow ${motion.navMs}ms ease, opacity ${motion.navMs}ms ease;}
[role="button"]:hover{transform:translateY(-1px);box-shadow:0 0 22px rgba(43,224,122,0.45);}
[role="button"]:active{transform:scale(0.985);}
@media (prefers-reduced-motion: reduce){[role="button"],[role="button"]:hover,[role="button"]:active{transition:none;transform:none;animation:none;}}`;
}

export default function ThemeBridge({ children }: { children: React.ReactNode }) {
  const { preferences } = useProduct();
  const [reduced, setReduced] = useState(false);
  const textScale = textScaleFor(preferences.textSize);

  applyAppearance('emerald-glass', textScale, reduced);
  const palette = getPalette();

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduced(value);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduced);
    let media: MediaQueryList | null = null;
    const onMedia = (event: MediaQueryListEvent) => setReduced(event.matches);
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      media = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (media.matches) setReduced(true);
      media.addEventListener?.('change', onMedia);
    }
    return () => {
      mounted = false;
      subscription?.remove?.();
      media?.removeEventListener?.('change', onMedia);
    };
  }, []);

  useEffect(() => {
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme('dark');
    }
    SystemUI.setBackgroundColorAsync(palette.background).catch(() => {});
  }, [palette.background]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const id = 'loanagent-theme-motion';
    let node = document.getElementById(id) as HTMLStyleElement | null;
    if (!node) {
      node = document.createElement('style');
      node.id = id;
      document.head.appendChild(node);
    }
    node.textContent = hoverCss();
  }, [reduced]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, backgroundColor: palette.background }}>
        <StatusBar style="light" />
        {children}
      </View>
    </View>
  );
}
