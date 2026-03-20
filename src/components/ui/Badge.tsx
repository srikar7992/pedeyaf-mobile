import React from 'react';
import { Text, View, type ViewStyle } from 'react-native';
import { font, palette, radius } from '../../lib/theme';

export type BadgeColor = 'primary' | 'success' | 'warning' | 'danger' | 'gray' | 'amber';

const BADGE_MAP: Record<BadgeColor, { bg: string; text: string }> = {
  primary: { bg: '#E0E7FF', text: '#4338CA' },
  success: { bg: '#DCFCE7', text: '#16A34A' },
  warning: { bg: '#FEF9C3', text: '#A16207' },
  danger:  { bg: '#FEE2E2', text: '#DC2626' },
  gray:    { bg: '#F3F4F6', text: '#4B5563' },
  amber:   { bg: '#FEF3C7', text: '#D97706' },
};

export function Badge({ label, color = 'gray', style }: { label: string; color?: BadgeColor; style?: ViewStyle }) {
  const { bg, text } = BADGE_MAP[color];
  return (
    <View style={[{ paddingHorizontal: 8, paddingVertical: 3, backgroundColor: bg, borderRadius: radius.full, alignSelf: 'flex-start' }, style]}>
      <Text style={{ fontSize: 11, fontFamily: font.medium, color: text }}>{label}</Text>
    </View>
  );
}
