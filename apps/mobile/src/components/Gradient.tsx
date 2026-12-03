// A gradient fill that works the same on iOS and Android (CSS gradients are not on iOS in RN 0.88).
// Place it as the first child of a view with overflow: 'hidden'.
// It measures its parent and draws at that exact size: an SVG sized "100%" does not redraw
// when its parent changes width (that is what froze the progress bar).
import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

export function Gradient({
  stops,
  angle = 'vertical',
}: {
  stops: [number, string][];
  angle?: 'vertical' | 'horizontal' | 'diagonal';
}) {
  const id = `g${useId().replace(/:/g, '')}`;
  const [size, setSize] = useState({ w: 0, h: 0 });
  const end =
    angle === 'vertical' ? { x2: '0', y2: '1' } : angle === 'horizontal' ? { x2: '1', y2: '0' } : { x2: '1', y2: '1' };
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
      }}
    >
      {size.w > 0 && size.h > 0 ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" {...end}>
              {stops.map(([o, c]) => (
                <Stop key={o} offset={String(o)} stopColor={c} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width={size.w} height={size.h} fill={`url(#${id})`} />
        </Svg>
      ) : null}
    </View>
  );
}
