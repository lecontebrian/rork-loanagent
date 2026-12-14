import { Text, View, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { EM, Glass } from '@/components/emerald';
import { Fine, GlassRows, Page, PageHeader, Row, ScoreTrend } from '@/components/emeraldChrome';
import { DEMO_COPY } from '@/lib/serviceMode';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const RANGES = ['3 mo', '6 mo', '9 mo', 'All'] as const;

export default function CreditHistoryScreen() {
  const router = useRouter();
  const { creditInfo } = useApp();
  const [range, setRange] = useState<(typeof RANGES)[number]>('9 mo');
  const current = creditInfo?.score ?? 712;
  const series = [current - 44, current - 37, current - 41, current - 28, current - 22, current - 24, current - 14, current - 7, current];
  const slice = range === '3 mo' ? 3 : range === '6 mo' ? 6 : 9;
  const values = series.slice(-slice);
  const labels = MONTHS.slice(-slice);
  const events = [
    ['Latest', `Score updated to ${current}`, '+14 pts'],
    ['Prior', 'Balance paid down', '+7 pts'],
    ['Earlier', 'New inquiry on a quote', '−2 pts'],
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Page tab="credit">
        <PageHeader title="Score history" subtitle={`Last ${slice} months`} onBack={() => router.back()} />
        <View style={{ flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: EM.line, marginTop: 14 }}>
          {RANGES.map((item) => {
            const on = item === range;
            return (
              <Pressable key={item} onPress={() => setRange(item)} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: on ? EM.green : 'transparent', alignItems: 'center' }}>
                <Text style={{ color: on ? EM.ink : EM.muted, fontWeight: '600', fontSize: 13 }}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
        <Glass style={{ marginTop: 12, paddingTop: 16, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, alignItems: 'flex-end' }}>
            <View>
              <Text style={{ color: EM.muted, fontSize: 11, letterSpacing: 1.4, fontWeight: '600' }}>CURRENT</Text>
              <Text style={{ color: EM.text, fontSize: 28, fontWeight: '800' }}>{current}</Text>
            </View>
            <View style={{ backgroundColor: EM.accTint, borderWidth: 1, borderColor: EM.accLine, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ color: EM.glow, fontWeight: '700', fontSize: 12.5 }}>+{current - values[0]} since {labels[0]}</Text>
            </View>
          </View>
          <ScoreTrend values={values} labels={labels} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, marginTop: -4 }}>
            {labels.map((label) => (
              <Text key={label} style={{ color: EM.muted, fontSize: 11 }}>{label}</Text>
            ))}
          </View>
        </Glass>
        <Text style={{ color: EM.text, fontSize: 17, fontWeight: '700', marginTop: 18, marginBottom: 10 }}>What changed</Text>
        <GlassRows>
          {events.map((event, index) => (
            <Row
              key={event[1]}
              first={index === 0}
              title={event[1]}
              subtitle={event[0]}
              trailing={<Text style={{ color: event[2].startsWith('+') ? EM.glow : '#FF5C6C', fontWeight: '700' }}>{event[2]}</Text>}
            />
          ))}
        </GlassRows>
        <Fine>{DEMO_COPY.score}</Fine>
      </Page>
    </>
  );
}
