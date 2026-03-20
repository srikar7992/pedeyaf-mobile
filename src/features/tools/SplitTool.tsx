import React, { useState } from 'react';
import { Alert, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, useTheme } from '../../lib/theme';
import { Button, Card } from '../../components/ui';
import { ToolNav } from './ToolNav';

export function SplitTool({ onBack }: { onBack: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState('1-5');

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ToolNav title="Split PDF" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Text style={{ fontSize: 18, fontFamily: font.semibold, color: theme.colors.text }}>Page Range</Text>
        <Card>
          <Text style={{ color: theme.colors.textSecondary, marginBottom: 8 }}>Enter page range (e.g. 1-10, 15-20)</Text>
          <View style={{ height: 48, borderRadius: radius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, paddingHorizontal: 12, justifyContent: 'center' }}>
            <Text style={{ color: theme.colors.text }}>{range}</Text>
          </View>
        </Card>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>Projected Artifact Count: 1 new file</Text>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button title="Split PDF" onPress={() => { onBack(); Alert.alert("Success", "PDF split successfully."); }} fullWidth size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB' },
});
