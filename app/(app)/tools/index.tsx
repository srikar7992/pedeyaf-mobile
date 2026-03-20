import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert, FlatList, Pressable, ScrollView,
  StyleSheet, Text, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, shadow, useTheme } from '../../../src/lib/theme';
import { Badge, Button, Card } from '../../../src/components/ui';

const TOOLS = [
  { id: 'merge',    icon: '🔗', label: 'Merge PDFs',   desc: 'Combine multiple PDFs into one',    color: '#6366F1' },
  { id: 'split',    icon: '✂️',  label: 'Split PDF',    desc: 'Extract pages into separate files', color: '#22C55E' },
  { id: 'compress', icon: '🗜️',  label: 'Compress PDF', desc: 'Reduce file size for sharing',      color: '#F59E0B' },
  { id: 'convert',  icon: '🔄', label: 'Convert',      desc: 'Images ↔ PDF',                      color: '#EF4444' },
] as const;

const RECENT_JOBS = [
  { id: 'j1', type: 'Merge',    name: 'Q3 Reports Merged.pdf', status: 'Completed', time: '2h ago' },
  { id: 'j2', type: 'Compress', name: 'Contract_compressed.pdf', status: 'Processing', time: '5m ago' },
  { id: 'j3', type: 'Split',    name: 'Tax Return split', status: 'Failed',     time: '1d ago' },
];

type ToolId = typeof TOOLS[number]['id'];
type SubScreen = null | ToolId;

import { ConvertTool } from '../../../src/features/tools/ConvertTool';
import { SplitTool } from '../../../src/features/tools/SplitTool';
import { MergeTool } from '../../../src/features/tools/MergeTool';
import { CompressTool } from '../../../src/features/tools/CompressTool';

// ── Tools home ──────────────────────────────────────────────
export default function ToolsScreen() {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tool: ToolId }>();
  const [sub, setSub] = useState<SubScreen>(null);

  useEffect(() => {
    if (params.tool) {
      setSub(params.tool);
    }
  }, [params.tool]);

  if (sub === 'merge')    return <MergeTool onBack={() => setSub(null)} />;
  if (sub === 'compress') return <CompressTool onBack={() => setSub(null)} />;
  if (sub === 'convert')  return <ConvertTool onBack={() => setSub(null)} />;
  if (sub === 'split')    return <SplitTool onBack={() => setSub(null)} />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 40, gap: 24 }}
    >
      <Text style={{ fontSize: 26, fontFamily: font.bold, color: theme.colors.text }}>PDF Tools</Text>

      {/* Tool grid */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {TOOLS.map((tool) => (
          <Pressable
            key={tool.id}
            onPress={() => {
              setSub(tool.id);
            }}
            style={({ pressed }) => ({ width: '47.5%', opacity: pressed ? 0.85 : 1 })}
          >
            <View style={[styles.toolCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, shadow.sm]}>
              <View style={[styles.toolIconBox, { backgroundColor: tool.color + '18' }]}>
                <Text style={{ fontSize: 26 }}>{tool.icon}</Text>
              </View>
              <Text style={{ fontFamily: font.semibold, color: theme.colors.text, fontSize: 15, marginTop: 10 }}>{tool.label}</Text>
              <Text style={{ fontFamily: font.regular, color: theme.colors.textSecondary, fontSize: 12, marginTop: 3 }}>{tool.desc}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* Recent jobs */}
      <Text style={{ fontSize: 17, fontFamily: font.semibold, color: theme.colors.text }}>Recent activity</Text>
      <View style={{ gap: 10 }}>
        {RECENT_JOBS.map((job) => (
          <Card key={job.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[styles.jobIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
              <Text style={{ fontSize: 16 }}>{job.type === 'Merge' ? '🔗' : job.type === 'Compress' ? '🗜️' : '✂️'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ fontFamily: font.medium, color: theme.colors.text, fontSize: 14 }}>{job.name}</Text>
              <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{job.type} · {job.time}</Text>
            </View>
            <Badge
              label={job.status}
              color={job.status === 'Completed' ? 'success' : job.status === 'Processing' ? 'amber' : 'danger'}
            />
          </Card>
        ))}
      </View>
    </ScrollView>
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
  toolNav:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  toolCard:    { padding: 16, borderRadius: radius.xl, borderWidth: 1 },
  toolIconBox: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  qualityCard: { alignItems: 'center', padding: 12, borderRadius: radius.lg, gap: 4 },
  jobIcon:     { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
