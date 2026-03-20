// app/(app)/activity/index.tsx
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, palette, radius, spacing, useTheme } from '../../../src/lib/theme';

const MOCK_ACTIVITY = [
  { id: '1', type: 'scan',    title: 'New Scan Created',  desc: 'Document "Invoice #1042.pdf"', time: '2h ago', icon: '📷' },
  { id: '2', type: 'convert', title: 'PDF Converted',     desc: 'Work Report → Word Document',   time: '4h ago', icon: '🔄' },
  { id: '3', type: 'share',   title: 'Artifact Shared',   desc: 'Shared "NDA" with Alice',      time: '1d ago', icon: '🔗' },
  { id: '4', type: 'delete',  title: 'Artifact Deleted',  desc: 'Meeting Notes Jan 15',         time: '2d ago', icon: '🗑️' },
  { id: '5', type: 'scan',    title: 'Batch Scan',        desc: 'Product Roadmap (18 pages)',   time: '3d ago', icon: '📷' },
];

export default function ActivityScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const Header = useMemo(() => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Activity</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>History of your digital artifacts</Text>
    </View>
  ), [theme]);

  const renderItem = ({ item }: { item: typeof MOCK_ACTIVITY[0] }) => (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={[styles.iconBox, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Text style={styles.icon}>{item.icon}</Text>
      </View>
      <View style={styles.details}>
        <Text style={[styles.itemTitle, { color: theme.colors.text }]}>{item.title}</Text>
        <Text style={[styles.itemDesc, { color: theme.colors.textSecondary }]}>{item.desc}</Text>
        <Text style={[styles.itemTime, { color: theme.colors.textMuted }]}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={MOCK_ACTIVITY}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={Header}
        contentContainerStyle={[styles.list, { paddingTop: insets.top + 12, paddingBottom: 100 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 16 },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontFamily: font.bold },
  subtitle: { fontSize: 14, fontFamily: font.regular, marginTop: 4 },
  card: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 22 },
  details: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 16, fontFamily: font.semibold },
  itemDesc: { fontSize: 14, fontFamily: font.regular },
  itemTime: { fontSize: 12, fontFamily: font.regular, marginTop: 2 },
});
