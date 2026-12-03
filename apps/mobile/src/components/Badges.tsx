// Pill (small rounded label) and Tile (42x42 icon square), in the mockup's colour tones.
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText } from './AppText';
import { Gradient } from './Gradient';
import { Icon, type IconName } from './Icon';
import { toneColors, type Tone } from './Tone';

export function Pill({
  label,
  tone = 'accent',
  icon,
  style,
}: {
  label: string;
  tone?: Tone;
  icon?: IconName;
  /** in a column, pass { alignSelf: 'flex-start' } so it doesn't stretch */
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useUnistyles();
  const { bg, fg } = toneColors(theme, tone);
  return (
    <View style={[styles.pill, { backgroundColor: bg }, style]}>
      {tone === 'prem' ? <Gradient stops={theme.gradients.prem} angle="horizontal" /> : null}
      {icon ? <Icon name={icon} size={13} color={fg} stroke={2.4} /> : null}
      <AppText variant="small" weight={700} style={{ color: fg }}>
        {label}
      </AppText>
    </View>
  );
}

export function Tile({ icon, tone = 'accent', size = 42 }: { icon: IconName; tone?: Tone; size?: number }) {
  const { theme } = useUnistyles();
  const { bg, fg } = toneColors(theme, tone);
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: bg }]}>
      {tone === 'prem' ? <Gradient stops={theme.gradients.prem} angle="diagonal" /> : null}
      <Icon name={icon} size={Math.round(size * 0.48)} color={fg} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  tile: { borderRadius: theme.radius.tile, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
}));
