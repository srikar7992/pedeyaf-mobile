import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, useTheme } from '../../lib/theme';
import { Button, Card } from '../../components/ui';
import { ToolNav } from './ToolNav';

const CONVERT_FORMATS = [
  { id: 'word',  label: 'Word',  icon: '📄', ext: '.docx' },
  { id: 'excel', label: 'Excel', icon: '📊', ext: '.xlsx' },
  { id: 'image', label: 'Image', icon: '🖼️', ext: '.jpg'  },
  { id: 'text',  label: 'Text',  icon: '📝', ext: '.txt'  },
];

export function ConvertTool({ onBack }: { onBack: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedFormat, setSelectedFormat] = useState('word');
  const [useOcr, setUseOcr] = useState(true);
  const [converting, setConverting] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ToolNav title="Convert PDF" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        <Text style={{ fontSize: 18, fontFamily: font.semibold, color: theme.colors.text }}>Select target format</Text>
        <View style={styles.grid}>
          {CONVERT_FORMATS.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => setSelectedFormat(f.id)}
              style={[
                styles.formatItem,
                {
                  borderColor: selectedFormat === f.id ? theme.colors.primary : theme.colors.border,
                  backgroundColor: selectedFormat === f.id ? theme.colors.primaryLight : theme.colors.surface,
                }
              ]}
            >
              <Text style={{ fontSize: 24 }}>{f.icon}</Text>
              <Text style={{ color: theme.colors.text, fontFamily: font.medium }}>{f.label}</Text>
            </Pressable>
          ))}
        </View>

        <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontFamily: font.semibold, color: theme.colors.text }}>Deep OCR Analysis</Text>
            <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>Better results for scanned documents</Text>
          </View>
          <Pressable onPress={() => setUseOcr(!useOcr)} style={[styles.switch, { backgroundColor: useOcr ? theme.colors.success : theme.colors.surfaceAlt }]}>
            <View style={[styles.switchThumb, { transform: [{ translateX: useOcr ? 20 : 0 }] }]} />
          </Pressable>
        </Card>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button title={converting ? "Converting..." : "Convert"} loading={converting} onPress={() => { setConverting(true); setTimeout(() => { setConverting(false); onBack(); Alert.alert("Success", "Conversion complete."); }, 2000); }} fullWidth size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  formatItem: { width: '47%', padding: 16, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', gap: 8 },
  switch: { width: 44, height: 24, borderRadius: 12, padding: 2 },
  switchThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB' },
});
