import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, useTheme } from '../../lib/theme';

interface ToolNavProps {
  title: string;
  onBack: () => void;
}

export function ToolNav({ title, onBack }: ToolNavProps) {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
        paddingTop: insets.top + 8,
    }}>
      <Pressable onPress={onBack} style={{ padding: 4 }} hitSlop={8}>
        <Text style={{ color: theme.colors.primary, fontFamily: font.medium, fontSize: 16 }}>‹ Back</Text>
      </Pressable>
      <Text style={{ fontFamily: font.semibold, fontSize: 17, color: theme.colors.text }}>{title}</Text>
      <View style={{ width: 64 }} />
    </View>
  );
}
