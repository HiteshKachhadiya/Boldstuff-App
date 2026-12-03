// Text in the mockup's type scale (h1, h2, lead, label...), always in Manrope.
import type { ReactNode } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import type { ColorName, Theme } from '../theme/unistyles';
import { font, type Weight } from '../theme/fonts';

export type TextVariant = keyof Theme['type'];

const DEFAULT_COLOR: Record<TextVariant, ColorName> = {
  hero: 'ink',
  h1: 'ink',
  h2: 'ink',
  h3: 'ink',
  lead: 'ink2',
  body: 'ink',
  small: 'ink3',
  label: 'ink3',
};

export function AppText({
  variant = 'body',
  color,
  weight,
  align,
  style,
  children,
  ...rest
}: TextProps & {
  variant?: TextVariant;
  color?: ColorName;
  weight?: Weight;
  align?: TextStyle['textAlign'];
  children?: ReactNode;
}) {
  const { theme } = useUnistyles();
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        theme.type[variant],
        { color: theme.colors[color ?? DEFAULT_COLOR[variant]] },
        weight ? font(weight) : null,
        align ? { textAlign: align } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  // Android adds extra space above text in custom fonts; this keeps line heights like the mockup
  base: { includeFontPadding: false },
});
