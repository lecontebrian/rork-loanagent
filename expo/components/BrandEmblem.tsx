import { Image, type ImageStyle, type StyleProp } from 'react-native';

const source = require('@/assets/images/icon.png');

/** Original dollar-sign tile. The image file is unchanged. */
export default function BrandEmblem({
  size = 48,
  style,
}: {
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={source}
      accessibilityLabel="Loan Agent"
      resizeMode="contain"
      style={[{ width: size, height: size }, style]}
    />
  );
}
