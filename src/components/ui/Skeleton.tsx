import React, { useEffect, useRef } from 'react';
import { Animated, Easing, type ViewStyle } from 'react-native';
import { radius, useTheme } from '../../lib/theme';

export function Skeleton({ width, height, borderRadius: br = radius.md, style }: {
  width: number | string; height: number; borderRadius?: number; style?: ViewStyle;
}) {
  const theme = useTheme();
  const anim  = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1,   duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  return (
    <Animated.View style={[
      { width: width as any, height, borderRadius: br, backgroundColor: theme.colors.surfaceAlt, opacity: anim },
      style,
    ]} />
  );
}
