import React from 'react';
import { Pressable, ScrollView, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Polyline, Stop } from 'react-native-svg';
import { EM, Glass, GlossyButton, ScreenBackdrop, TabBar } from '@/components/emerald';

export const TAB_PAD = 120;

export function Page({
  children,
  tab,
  pad = 28,
}: {
  children: React.ReactNode;
  tab?: 'home' | 'offers' | 'credit' | 'loans' | 'profile';
  pad?: number;
}) {
  return (
    <ScreenBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: tab ? TAB_PAD : pad }}
      >
        {children}
      </ScrollView>
      {tab ? <TabBar active={tab} /> : null}
    </ScreenBackdrop>
  );
}

export function PageHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 6 }}>
      {onBack ? (
        <Pressable onPress={onBack} style={roundBtn}>
          <ArrowLeft color={EM.text} size={20} />
        </Pressable>
      ) : (
        <View style={{ width: 40 }} />
      )}
      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 8 }}>
        <Text style={{ color: EM.text, fontSize: 17, fontWeight: '700' }}>{title}</Text>
        {subtitle ? <Text style={{ color: EM.muted, fontSize: 12.5, marginTop: 2 }}>{subtitle}</Text> : null}
      </View>
      {right || <View style={{ width: 40 }} />}
    </View>
  );
}

export function Eyebrow({ children }: { children: string }) {
  return <Text style={{ color: EM.muted, fontSize: 11, letterSpacing: 1.4, fontWeight: '600', textTransform: 'uppercase', marginTop: 14, marginBottom: 8, marginLeft: 2 }}>{children}</Text>;
}

export function SectionTitle({ title, link, onLink }: { title: string; link?: string; onLink?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18, marginBottom: 10 }}>
      <Text style={{ color: EM.text, fontSize: 17, fontWeight: '700' }}>{title}</Text>
      {link ? (
        <Pressable onPress={onLink}>
          <Text style={{ color: EM.glow, fontSize: 13, fontWeight: '600' }}>{link}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function IconTile({ children, size = 38 }: { children: React.ReactNode; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        backgroundColor: EM.accTint,
        borderWidth: 1,
        borderColor: EM.accLine,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}

export function GlassRows({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Glass style={[{ paddingVertical: 2, overflow: 'hidden' }, style]}>{children}</Glass>;
}

export function Row({
  icon,
  title,
  subtitle,
  trailing,
  onPress,
  first,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
  first?: boolean;
}) {
  const body = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: 'rgba(255,255,255,0.07)',
      }}
    >
      {icon}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: EM.text, fontSize: 14.5, fontWeight: '600' }}>{title}</Text>
        {subtitle ? <Text style={{ color: EM.muted, fontSize: 12, marginTop: 2 }}>{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
  if (!onPress) return body;
  return <Pressable onPress={onPress}>{body}</Pressable>;
}

export function Chevron() {
  return <ChevronRight color={EM.faint} size={16} />;
}

export function ProgressBar({ pct }: { pct: number }) {
  return (
    <View style={{ height: 5, borderRadius: 3, backgroundColor: EM.track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: '100%', borderRadius: 3, backgroundColor: EM.glow }} />
    </View>
  );
}

export function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', padding: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.04)' }}>
      <Text style={{ color: EM.muted, fontSize: 11 }}>{label}</Text>
      <Text style={{ color: accent ? EM.glow : EM.text, fontSize: 19, fontWeight: '800', marginTop: 2 }}>{value}</Text>
    </View>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        height: 48,
        borderRadius: EM.radiusBtn,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.14)',
      }}
    >
      <Text style={{ color: EM.text, fontSize: 14.5, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, danger }: { label: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        height: 48,
        borderRadius: EM.radiusBtn,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: danger ? 'rgba(255,92,108,0.45)' : EM.accLine,
      }}
    >
      <Text style={{ color: danger ? '#FF5C6C' : EM.text, fontSize: 15, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function GlossyBlock({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <View style={{ marginTop: 16 }}>
      <GlossyButton label={label} onPress={onPress} />
    </View>
  );
}

export function OfferPanel({
  name,
  initials,
  apr,
  monthly,
  term,
  match,
  best,
  cta,
  onPress,
}: {
  name: string;
  initials: string;
  apr: string;
  monthly: string;
  term: string;
  match: string;
  best?: boolean;
  cta: string;
  onPress?: () => void;
}) {
  return (
    <Glass
      style={{
        marginTop: best ? 18 : 12,
        padding: 14,
        overflow: 'visible',
        borderColor: best ? EM.green : EM.line,
        borderWidth: best ? 1.5 : 1,
      }}
    >
      {best ? (
        <View style={{ position: 'absolute', top: -11, right: 16, backgroundColor: EM.green, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 2 }}>
          <Text style={{ color: EM.ink, fontSize: 11 }}>★</Text>
          <Text style={{ color: EM.ink, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8 }}>BEST MATCH</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
        <View style={{ width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0e1c1a', borderWidth: 1, borderColor: EM.line }}>
          <Text style={{ color: '#E6FFF5', fontWeight: '800', fontSize: 13 }}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: EM.text, fontSize: 15, fontWeight: '700' }}>{name}</Text>
          <Text style={{ color: EM.muted, fontSize: 11.5, marginTop: 1 }}>{match} match</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', marginTop: 10, paddingTop: 9, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' }}>
        {[
          ['APR', apr],
          ['Monthly', monthly],
          ['Term', term],
        ].map(([label, value], index) => (
          <View key={label} style={{ flex: index === 0 ? 1.1 : 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 1 : 0, borderLeftColor: 'rgba(255,255,255,0.08)' }}>
            <Text style={{ color: EM.muted, fontSize: 10.5, fontWeight: '600', letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
            <Text style={{ color: EM.text, fontSize: 17, fontWeight: '700', marginTop: 2 }}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 12 }}>
        <GlossyButton compact label={cta} onPress={onPress} />
      </View>
    </Glass>
  );
}

export function ScoreTrend({ values, labels }: { values: number[]; labels: string[] }) {
  const w = 330;
  const h = 180;
  const min = Math.min(...values) - 12;
  const max = Math.max(...values) + 12;
  const pts = values.map((value, index) => {
    const x = 16 + (index * (w - 32)) / Math.max(1, values.length - 1);
    const y = h - 28 - ((value - min) / (max - min)) * (h - 52);
    return { x, y, value };
  });
  const d = pts.map((point) => `${point.x},${point.y}`).join(' ');
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
      <Defs>
        <SvgGradient id="trend" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={EM.pressed} />
          <Stop offset="1" stopColor={EM.glow} />
        </SvgGradient>
      </Defs>
      <Polyline points={d} fill="none" stroke="url(#trend)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((point, index) => (
        <Circle key={labels[index] || index} cx={point.x} cy={point.y} r={index === pts.length - 1 ? 5 : 3.5} fill={index === pts.length - 1 ? '#fff' : '#000'} stroke={EM.green} strokeWidth={2} />
      ))}
    </Svg>
  );
}

export function Fine({ children }: { children: string }) {
  return <Text style={{ color: EM.faint, fontSize: 10.5, textAlign: 'center', marginTop: 12, lineHeight: 15 }}>{children}</Text>;
}

const roundBtn: ViewStyle = {
  width: 40,
  height: 40,
  borderRadius: 20,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(255,255,255,0.06)',
  borderWidth: 1,
  borderColor: EM.line,
};
