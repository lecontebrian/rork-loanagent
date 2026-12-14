import { Text, View } from 'react-native';

const FILLS = ['#24362C', '#1E3348', '#3A3228', '#2C3140', '#2A3330', '#34303A'];

function hashName(name: string) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export function initials(name: string) {
  const parts = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '•';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/** Neutral letter mark. Avoids remote trademark logos that often fail to load. */
export default function Mark({
  name,
  size = 44,
}: {
  name: string;
  size?: number;
}) {
  return (
    <View
      accessibilityLabel={`${name} placeholder`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        backgroundColor: FILLS[hashName(name) % FILLS.length],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          color: '#F4F7F5',
          fontWeight: '700',
          fontSize: Math.max(12, Math.round(size * 0.32)),
        }}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
