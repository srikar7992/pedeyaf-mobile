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

export function MergeTool({ onBack }: { onBack: () => void }) {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const [step,      setStep]      = useState<1 | 2 | 3>(1);
  const [selected,  setSelected]  = useState<string[]>([]);
  const [order,     setOrder]     = useState<string[]>([]);
  const [outName,   setOutName]   = useState(`Merged_${new Date().toLocaleDateString()}`);
  const [merging,   setMerging]   = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const proceed = () => {
    if (step === 1) { setOrder(selected); setStep(2); }
    else if (step === 2) setStep(3);
    else {
      setMerging(true);
      setTimeout(() => { setMerging(false); onBack(); Alert.alert('Merge started', 'Your merged PDF will appear in Files.'); }, 1400);
    }
  };

  const STEPS = ['Select', 'Order', 'Confirm'];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ToolNav title="Merge PDFs" onBack={onBack} />

      {/* Step indicator */}
      <View style={styles.stepRow}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <View style={[
                styles.stepDot,
                { backgroundColor: i + 1 <= step ? theme.colors.primary : theme.colors.surfaceAlt,
                  borderColor: i + 1 <= step ? theme.colors.primary : theme.colors.border },
              ]}>
                {i + 1 < step
                  ? <Text style={{ color: '#fff', fontSize: 12, fontFamily: font.bold }}>✓</Text>
                  : <Text style={{ color: i + 1 === step ? '#fff' : theme.colors.textMuted, fontSize: 12, fontFamily: font.bold }}>{i + 1}</Text>
                }
              </View>
              <Text style={{ fontSize: 11, color: i + 1 === step ? theme.colors.primary : theme.colors.textMuted, fontFamily: font.medium }}>
                {s}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View style={{ flex: 1, height: 1.5, backgroundColor: i + 1 < step ? theme.colors.primary : theme.colors.border, marginBottom: 18 }} />
            )}
          </React.Fragment>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 100 }}>
        {step === 1 && MOCK_DOCS.map((doc) => {
          const sel = selected.includes(doc.id);
          const orderNum = selected.indexOf(doc.id) + 1;
          return (
            <Pressable key={doc.id} onPress={() => toggle(doc.id)}>
              <View style={[
                styles.selectDoc,
                { backgroundColor: sel ? theme.colors.primaryLight : theme.colors.surface, borderColor: sel ? theme.colors.primary : theme.colors.border },
              ]}>
                {sel && (
                  <View style={[styles.orderCircle, { backgroundColor: theme.colors.primary }]}>
                    <Text style={{ color: '#fff', fontSize: 11, fontFamily: font.bold }}>{orderNum}</Text>
                  </View>
                )}
                <Text style={{ fontSize: 18 }}>📄</Text>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontFamily: font.medium, color: theme.colors.text, fontSize: 14 }}>{doc.name}</Text>
                  <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{doc.pages} pages</Text>
                </View>
                <View style={[styles.checkbox, { borderColor: sel ? theme.colors.primary : theme.colors.border, backgroundColor: sel ? theme.colors.primary : 'transparent' }]}>
                  {sel && <Text style={{ color: '#fff', fontSize: 11 }}>✓</Text>}
                </View>
              </View>
            </Pressable>
          );
        })}

        {step === 2 && order.map((id, i) => {
          const doc = MOCK_DOCS.find((d) => d.id === id)!;
          return (
            <View key={id} style={[styles.orderRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <View style={[styles.orderCircle, { backgroundColor: theme.colors.primary }]}>
                <Text style={{ color: '#fff', fontSize: 12, fontFamily: font.bold }}>{i + 1}</Text>
              </View>
              <Text style={{ fontSize: 16 }}>📄</Text>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontFamily: font.medium, color: theme.colors.text }}>{doc.name}</Text>
                <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{doc.pages} pages</Text>
              </View>
              <Text style={{ color: theme.colors.textMuted, fontSize: 18 }}>⠿</Text>
            </View>
          );
        })}

        {step === 3 && (
          <View style={{ gap: 16 }}>
            <Card>
              <Text style={{ fontSize: 13, fontFamily: font.medium, color: theme.colors.textSecondary, marginBottom: 8 }}>
                Output name
              </Text>
              <Text style={{ fontSize: 15, fontFamily: font.semibold, color: theme.colors.text }}>{outName}.pdf</Text>
            </Card>
            <Card style={{ gap: 12 }}>
              {[
                ['Files', `${selected.length} PDFs`],
                ['Total pages', `${MOCK_DOCS.filter((d) => selected.includes(d.id)).reduce((s, d) => s + d.pages, 0)}`],
                ['Estimated size', '~3.2 MB'],
              ].map(([k, v]) => (
                <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>{k}</Text>
                  <Text style={{ color: theme.colors.text, fontFamily: font.medium, fontSize: 14 }}>{v}</Text>
                </View>
              ))}
            </Card>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step === 1 && selected.length < 2 && (
          <Text style={{ color: theme.colors.textMuted, fontSize: 13, textAlign: 'center', marginBottom: 8 }}>
            Select at least 2 documents
          </Text>
        )}
        <Pressable
          onPress={proceed}
          disabled={(step === 1 && selected.length < 2) || merging}
          style={[styles.proceedBtn, { backgroundColor: (step === 1 && selected.length < 2) ? theme.colors.primaryLight : theme.colors.primary }]}
        >
          <Text style={{ color: (step === 1 && selected.length < 2) ? theme.colors.primaryText : '#fff', fontFamily: font.semibold, fontSize: 16 }}>
            {merging ? 'Merging…' : step === 3 ? 'Merge' : 'Continue →'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stepRow:     { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 24, paddingVertical: 16, gap: 8 },
  stepDot:     { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  selectDoc:   { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1 },
  orderRow:    { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1 },
  orderCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkbox:    { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  proceedBtn:  { height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  footer:      { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB' },
});
