import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, useTheme } from '../../lib/theme';
import { Button, Card } from '../../components/ui';
import { ToolNav } from './ToolNav';

const MOCK_DOCS = [
  { id: 'd1', name: 'Q3 Financial Report.pdf', pages: 12 },
  { id: 'd2', name: 'Invoice #1042.pdf',        pages: 2  },
  { id: 'd3', name: 'NDA - Acme Corp.pdf',      pages: 8  },
  { id: 'd4', name: 'Meeting Notes.pdf',         pages: 3  },
  { id: 'd5', name: 'Product Roadmap.pdf',       pages: 18 },
];

const QUALITY_OPTS = [
  { key: 'low',    label: 'Small',    ratio: '~60% smaller', dpi: '72 DPI'  },
  { key: 'medium', label: 'Balanced', ratio: '~40% smaller', dpi: '150 DPI' },
  { key: 'high',   label: 'Quality',  ratio: '~20% smaller', dpi: '300 DPI' },
] as const;

export function CompressTool({ onBack }: { onBack: () => void }) {
  const theme   = useTheme();
  const insets  = useSafeAreaInsets();
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [quality, setQuality]         = useState<'low' | 'medium' | 'high'>('medium');
  const [compressing, setCompressing] = useState(false);

  const origSize = 3.2;
  const ratioMap = { low: 0.4, medium: 0.6, high: 0.8 };
  const newSize  = (origSize * ratioMap[quality]).toFixed(1);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ToolNav title="Compress PDF" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 100 }}>

        {/* Document picker */}
        <Text style={{ fontFamily: font.semibold, color: theme.colors.text, fontSize: 15 }}>Select document</Text>
        {MOCK_DOCS.slice(0, 4).map((doc) => (
          <Pressable key={doc.id} onPress={() => setSelectedDoc(doc.id)}>
            <View key={doc.id} style={[
              styles.selectDoc,
              { backgroundColor: selectedDoc === doc.id ? theme.colors.primaryLight : theme.colors.surface, borderColor: selectedDoc === doc.id ? theme.colors.primary : theme.colors.border },
            ]}>
              <Text style={{ fontSize: 18 }}>📄</Text>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontFamily: font.medium, color: theme.colors.text, fontSize: 14 }}>{doc.name}</Text>
                <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>3.2 MB · {doc.pages} pages</Text>
              </View>
              {selectedDoc === doc.id && <Text style={{ color: theme.colors.primary, fontSize: 20 }}>✓</Text>}
            </View>
          </Pressable>
        ))}

        {/* Quality selector */}
        <Text style={{ fontFamily: font.semibold, color: theme.colors.text, fontSize: 15, marginTop: 8 }}>Output quality</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {QUALITY_OPTS.map((opt) => (
            <Pressable key={opt.key} onPress={() => setQuality(opt.key)} style={{ flex: 1 }}>
              <View key={opt.key} style={[
                styles.qualityCard,
                { backgroundColor: quality === opt.key ? theme.colors.primaryLight : theme.colors.surface, borderColor: quality === opt.key ? theme.colors.primary : theme.colors.border, borderWidth: quality === opt.key ? 2 : 1 },
              ]}>
                <Text style={{ fontSize: 14, fontFamily: font.semibold, color: quality === opt.key ? theme.colors.primary : theme.colors.text }}>{opt.label}</Text>
                <Text style={{ fontSize: 11, color: theme.colors.textSecondary, textAlign: 'center' }}>{opt.ratio}</Text>
                <Text style={{ fontSize: 10, color: theme.colors.textMuted, textAlign: 'center' }}>{opt.dpi}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Before / after preview */}
        {selectedDoc && (
          <Card style={{ gap: 12 }}>
            <Text style={{ fontFamily: font.semibold, color: theme.colors.text }}>Size preview</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 22, fontFamily: font.bold, color: theme.colors.textSecondary }}>{origSize} MB</Text>
                <Text style={{ fontSize: 12, color: theme.colors.textMuted }}>Original</Text>
              </View>
              <Text style={{ fontSize: 22, color: theme.colors.primary }}>→</Text>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 22, fontFamily: font.bold, color: theme.colors.success }}>{newSize} MB</Text>
                <Text style={{ fontSize: 12, color: theme.colors.textMuted }}>Compressed</Text>
              </View>
            </View>
            {/* Bar visualization */}
            <View style={{ height: 8, backgroundColor: theme.colors.surfaceAlt, borderRadius: radius.full, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${ratioMap[quality] * 100}%` as any, backgroundColor: theme.colors.success, borderRadius: radius.full }} />
            </View>
          </Card>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={compressing ? 'Compressing…' : `Compress → ~${newSize} MB`}
          onPress={() => {
            if (!selectedDoc) { Alert.alert('Select a document first'); return; }
            setCompressing(true);
            setTimeout(() => { setCompressing(false); onBack(); Alert.alert('Compression started', 'Compressed PDF will appear in Files.'); }, 1400);
          }}
          disabled={compressing || !selectedDoc}
          fullWidth
          size="lg"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  selectDoc:   { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1 },
  qualityCard: { alignItems: 'center', padding: 12, borderRadius: radius.lg, gap: 4 },
  footer:      { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB' },
});
