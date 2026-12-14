import { Text, View, StyleSheet } from 'react-native';
import Svg, { Polyline, Line, Rect } from 'react-native-svg';
import colors from '@/constants/colors';

export interface ChartPoint {
  label: string;
  value: number;
}

function bounds(values: number[]) {
  const max = Math.max(1, ...values);
  return { max };
}

export function PayoffChart({ points }: { points: ChartPoint[] }) {
  const width = 320;
  const height = 140;
  const pad = 8;
  const { max } = bounds(points.map((point) => point.value));
  const step = points.length > 1 ? (width - pad * 2) / (points.length - 1) : 0;
  const coords = points
    .map((point, index) => {
      const x = pad + index * step;
      const y = height - pad - (point.value / max) * (height - pad * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <View accessibilityLabel="Payoff chart showing the remaining balance over time">
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke={colors.border} strokeWidth={1} />
        <Polyline points={coords} fill="none" stroke={colors.primary} strokeWidth={3} />
      </Svg>
      <View style={styles.axis}>
        <Text style={styles.axisText}>{points[0]?.label}</Text>
        <Text style={styles.axisText}>{points[points.length - 1]?.label}</Text>
      </View>
    </View>
  );
}

export function SpendingChart({ points }: { points: ChartPoint[] }) {
  const width = 320;
  const height = 140;
  const { max } = bounds(points.map((point) => point.value));
  const gap = 8;
  const barWidth = points.length > 0 ? (width - gap * (points.length + 1)) / points.length : 0;

  return (
    <View accessibilityLabel="Spending chart comparing category totals">
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {points.map((point, index) => {
          const barHeight = (point.value / max) * (height - 16);
          const x = gap + index * (barWidth + gap);
          const y = height - 8 - barHeight;
          return <Rect key={point.label} x={x} y={y} width={barWidth} height={barHeight} rx={4} fill={colors.secondary} />;
        })}
      </Svg>
      <View style={styles.axis}>
        {points.map((point) => (
          <Text key={point.label} style={styles.axisText} numberOfLines={1}>
            {point.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  axisText: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
  },
});
