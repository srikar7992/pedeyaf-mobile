import React from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { radius, shadow, useTheme } from '../../lib/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  onLongPress?: () => void;
  padding?: number;
  elevated?: boolean;
}

export function Card({ children, style, onPress, onLongPress, padding = 16, elevated }: CardProps) {
  const theme = useTheme();
  const box = (
    <View style={[
      {
        backgroundColor: elevated ? theme.colors.surfaceElevated : theme.colors.surface,
        borderRadius: radius.lg,
        padding,
        borderWidth: 1,
        borderColor: theme.colors.border,
      },
      elevated ? shadow.md : shadow.sm,
      style,
    ]}>
      {children}
    </View>
  );
  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
      >
        {box}
      </Pressable>
    );
  }
  return box;
}
