import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { Bell, CreditCard, Home, Settings, User, Wallet } from 'lucide-react-native';
import BrandEmblem from '@/components/BrandEmblem';
import { getMotion, getReducedMotion } from '@/lib/theme/runtime';

export const EM = {
  black: '#000000',
  green: '#00A651',
  glow: '#2BE07A',
  pressed: '#007A3B',
  ink: '#000000',
  text: '#FFFFFF',
  muted: '#A9B4C4',
  faint: '#6E7681',
  line: 'rgba(255,255,255,0.10)',
  accLine: 'rgba(43,224,122,0.36)',
  accTint: 'rgba(0,166,81,0.14)',
  track: '#24272B',
  radius: 24,
  radiusSm: 14,
  radiusBtn: 16,
};

export function ScreenBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: EM.black }}>
      {Platform.OS === 'web' ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 420,
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'linear-gradient(#000, transparent)',
          } as ViewStyle}
        />
      ) : null}
      {children}
    </View>
  );
}

export function Glass({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        {
          backgroundColor: 'rgba(255,255,255,0.045)',
          borderWidth: 1,
          borderColor: EM.line,
          borderRadius: EM.radius,
          overflow: 'visible',
          shadowColor: '#000',
          shadowOpacity: 0.28,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 10 },
          ...(Platform.OS === 'web'
            ? ({
                backgroundImage: 'linear-gradient(160deg, rgba(255,255,255,0.075), rgba(255,255,255,0.028))',
                backdropFilter: 'blur(22px)',
              } as ViewStyle)
            : null),
        },
        style,
      ]}
    >
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 12, right: 12, height: 1, backgroundColor: 'rgba(255,255,255,0.18)' }} />
      {children}
    </View>
  );
}

export function GlossyButton({
  label,
  onPress,
  compact,
}: {
  label: string;
  onPress?: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }], opacity: pressed ? 0.92 : 1 }]}>
      <LinearGradient
        colors={[EM.glow, EM.green, EM.pressed]}
        locations={[0, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: compact ? 40 : 52,
          borderRadius: EM.radiusBtn,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          shadowColor: EM.green,
          shadowOpacity: 0.45,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -8,
            bottom: -8,
            right: 18,
            width: 22,
            backgroundColor: 'rgba(255,255,255,0.45)',
            transform: [{ skewX: '-20deg' }],
          }}
        />
        <Text style={{ color: EM.ink, fontSize: compact ? 14 : 16, fontWeight: '700' }}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function EmeraldRing({
  score,
  size = 168,
  showLabel = true,
}: {
  score: number;
  size?: number;
  showLabel?: boolean;
}) {
  const reduced = getReducedMotion();
  const motion = getMotion();
  const target = Math.max(0, Math.min(1, (score - 300) / 550));
  const progress = useRef(new Animated.Value(reduced ? target : 0)).current;
  const [value, setValue] = useState(reduced ? target : 0);

  useEffect(() => {
    if (reduced) {
      progress.setValue(target);
      setValue(target);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: target,
      duration: motion.ringMs || 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    const id = progress.addListener(({ value: next }) => setValue(next));
    animation.start();
    return () => {
      animation.stop();
      progress.removeListener(id);
    };
  }, [motion.ringMs, progress, reduced, target]);

  const R = 84;
  const C = 2 * Math.PI * R;
  const gauge = 0.75 * C;
  const prog = value * gauge;
  const ang = ((135 + value * 270) * Math.PI) / 180;
  const ex = 98 + R * Math.cos(ang);
  const ey = 98 + R * Math.sin(ang);
  const gid = 'emeraldRing';

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 196 196">
        <Defs>
          <SvgGradient id={gid} x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={EM.pressed} />
            <Stop offset="0.55" stopColor={EM.green} />
            <Stop offset="1" stopColor={EM.glow} />
          </SvgGradient>
        </Defs>
        <Circle cx="98" cy="98" r="70" fill="none" stroke={EM.accLine} strokeWidth="1" strokeDasharray="2 6" opacity={0.6} />
        <Circle
          cx="98"
          cy="98"
          r={R}
          fill="none"
          stroke={EM.track}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${gauge} ${C}`}
          rotation={135}
          originX={98}
          originY={98}
        />
        <Circle
          cx="98"
          cy="98"
          r={R}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${prog} ${C}`}
          rotation={135}
          originX={98}
          originY={98}
        />
        <Circle cx={ex} cy={ey} r={7} fill="#FFFFFF" stroke={EM.green} strokeWidth={2.5} />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: EM.text, fontSize: Math.round(size * 0.31), fontWeight: '800', letterSpacing: -2 }}>{score}</Text>
        <View style={{ marginTop: 6, paddingHorizontal: 11, paddingVertical: 3, borderRadius: 999, backgroundColor: EM.accTint, borderWidth: 1, borderColor: EM.accLine }}>
          <Text style={{ color: EM.glow, fontSize: 12, fontWeight: '700', letterSpacing: 1.6 }}>GOOD</Text>
        </View>
        {showLabel ? <Text style={{ color: EM.muted, fontSize: 11, marginTop: 6 }}>Illustrative score</Text> : null}
      </View>
    </View>
  );
}

const TABS = [
  { key: 'home', label: 'Home', icon: Home, href: '/dashboard' },
  { key: 'offers', label: 'Offers', icon: CreditCard, href: '/loan-offers?type=personal&amount=15000' },
  { key: 'credit', label: 'Credit', icon: Bell, href: '/credit-report' },
  { key: 'loans', label: 'Loans', icon: Wallet, href: '/loan-categories' },
  { key: 'profile', label: 'Profile', icon: User, href: '/settings/profile' },
] as const;

export function TabBar({ active }: { active: (typeof TABS)[number]['key'] }) {
  const router = useRouter();
  return (
    <View
      style={{
        position: 'absolute',
        left: 14,
        right: 14,
        bottom: 18,
        height: 66,
        borderRadius: 26,
        backgroundColor: 'rgba(16,16,16,0.88)',
        borderWidth: 1,
        borderColor: EM.line,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(26px)' } as ViewStyle) : null),
      }}
    >
      {TABS.map((tab) => {
        const on = tab.key === active;
        const Icon = tab.icon;
        return (
          <Pressable key={tab.key} onPress={() => router.push(tab.href as never)} style={{ alignItems: 'center', width: 64, gap: 3 }}>
            <Icon color={on ? EM.glow : EM.faint} size={22} strokeWidth={2} />
            <Text style={{ color: on ? EM.glow : EM.faint, fontSize: 10.5, fontWeight: '600' }}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function DashboardHome({
  name,
  score,
  trend,
  offers,
  nextPayment,
  nextDate,
  onCompare,
  onViewAll,
  onNotifications,
  onSettings,
  onOffer,
}: {
  name: string;
  score: number;
  trend: number;
  offers: { id: string; name: string; apr: number; pay: number; term: number; match: number }[];
  nextPayment: number | null;
  nextDate: string | null;
  onCompare: () => void;
  onViewAll: () => void;
  onNotifications: () => void;
  onSettings: () => void;
  onOffer: (id: string) => void;
}) {
  return (
    <ScreenBackdrop>
      <ScrollView contentContainerStyle={{ paddingTop: 18, paddingHorizontal: 20, paddingBottom: 66 + 18 + 20 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BrandEmblem size={38} />
            <View>
              <Text style={{ color: EM.muted, fontSize: 13, fontWeight: '500' }}>Welcome back</Text>
              <Text style={{ color: EM.text, fontSize: 20, fontWeight: '700' }}>{name}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={onNotifications} style={iconBtn}>
              <Bell color={EM.text} size={18} />
              <View style={{ position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: EM.green }} />
            </Pressable>
            <Pressable onPress={onSettings} style={iconBtn}>
              <Settings color={EM.text} size={18} />
            </Pressable>
          </View>
        </View>

        <Glass style={{ marginTop: 14, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16, alignItems: 'center' }}>
          <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={eyebrow}>Your credit score</Text>
            <View style={tag}>
              <Text style={tagText}>Illustrative</Text>
            </View>
          </View>
          <EmeraldRing score={score} size={148} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <View style={pill}>
              <Text style={{ color: EM.glow, fontWeight: '700', fontSize: 12.5 }}>{trend >= 0 ? '+' : ''}{trend} pts</Text>
            </View>
            <Text style={{ color: EM.muted, fontSize: 13 }}>this month</Text>
          </View>
          <View style={{ width: '100%', marginTop: 14 }}>
            <GlossyButton label="Compare sample offers →" onPress={onCompare} />
          </View>
          <Text style={{ color: EM.faint, fontSize: 10.5, textAlign: 'center', marginTop: 10, lineHeight: 15 }}>
            Illustrative score from what you entered. Not a credit bureau report.
          </Text>
        </Glass>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18, marginBottom: 10 }}>
          <Text style={{ color: EM.text, fontSize: 17, fontWeight: '700' }}>Matched for you</Text>
          <Pressable onPress={onViewAll}>
            <Text style={{ color: EM.glow, fontSize: 13, fontWeight: '600' }}>View All</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingTop: 16, paddingRight: 8, paddingBottom: 4 }}>
          {offers.slice(0, 3).map((offer, index) => (
            <Glass key={offer.id} style={{ width: 210, padding: 14, overflow: 'visible', borderColor: index === 0 ? EM.green : EM.line, borderWidth: index === 0 ? 1.5 : 1, marginTop: index === 0 ? 8 : 0 }}>
              {index === 0 ? (
                <View style={{ position: 'absolute', top: -11, right: 14, backgroundColor: EM.green, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 2 }}>
                  <Text style={{ color: EM.ink, fontSize: 11 }}>★</Text>
                  <Text style={{ color: EM.ink, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8 }}>BEST MATCH</Text>
                </View>
              ) : null}
              <Text style={{ color: EM.text, fontSize: 14.5, fontWeight: '700', marginTop: index === 0 ? 8 : 0 }}>{offer.name}</Text>
              <Text style={{ color: EM.muted, fontSize: 12, marginTop: 2 }}>{offer.match}% match</Text>
              <Text style={{ color: EM.faint, fontSize: 10.5, fontWeight: '600', letterSpacing: 0.6, marginTop: 14 }}>ESTIMATED APR</Text>
              <Text style={{ color: EM.text, fontSize: 34, fontWeight: '800', letterSpacing: -1 }}>{offer.apr.toFixed(2)}%</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={{ color: EM.muted, fontSize: 13 }}>${Math.round(offer.pay)}/mo</Text>
                <Text style={{ color: EM.muted, fontSize: 13 }}>{offer.term} mo</Text>
              </View>
              <View style={{ marginTop: 12 }}>
                <GlossyButton compact label={index === 0 ? 'Preview application' : 'View details'} onPress={() => onOffer(offer.id)} />
              </View>
            </Glass>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 }}>
          {[0, 1, 2, 3].map((dot) => (
            <View key={dot} style={{ height: 6, width: dot === 0 ? 20 : 6, borderRadius: 3, backgroundColor: dot === 0 ? EM.glow : EM.track }} />
          ))}
        </View>

        <Glass style={{ marginTop: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: EM.accTint, borderWidth: 1, borderColor: EM.accLine, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: EM.glow, fontWeight: '800' }}>$</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: EM.muted, fontSize: 12 }}>Next sample payment{nextDate ? ` · ${nextDate}` : ''}</Text>
            <Text style={{ color: EM.text, fontSize: 22, fontWeight: '800' }}>{nextPayment != null ? `$${Math.round(nextPayment)}` : '—'}</Text>
          </View>
        </Glass>
      </ScrollView>
      <TabBar active="home" />
    </ScreenBackdrop>
  );
}

const iconBtn: ViewStyle = {
  width: 38,
  height: 38,
  borderRadius: 19,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(255,255,255,0.06)',
  borderWidth: 1,
  borderColor: EM.line,
};
const eyebrow = { fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' as const, color: EM.muted, fontWeight: '600' as const };
const tag = { backgroundColor: EM.accTint, borderWidth: 1, borderColor: EM.accLine, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 };
const tagText = { color: '#9CF0BE', fontSize: 10.5, fontWeight: '700' as const, letterSpacing: 0.6 };
const pill = { backgroundColor: EM.accTint, borderWidth: 1, borderColor: EM.accLine, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 };
