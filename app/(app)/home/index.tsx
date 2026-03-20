// app/(app)/home/index.tsx
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActionSheetIOS, Alert, Animated, FlatList,
  Platform, Pressable, RefreshControl, ScrollView,
  StyleSheet, Text, View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, palette, radius, shadow, spacing, useTheme } from '../../../src/lib/theme';
import { Badge, Button, Card, EmptyState, Skeleton } from '../../../src/components/ui';

// ─── Mock data ────────────────────────────────────────────────
const MOCK_FOLDERS = [
  { id: '1', name: 'Work',     color: '#6366F1', count: 24 },
  { id: '2', name: 'Finance',  color: '#22C55E', count: 8 },
  { id: '3', name: 'Invoices', color: '#F59E0B', count: 15 },
  { id: '4', name: 'Contracts',color: '#EF4444', count: 3 },
];

const MOCK_DOCS = Array.from({ length: 12 }, (_, i) => ({
  id: `doc-${i}`,
  name: [
    'Q3 Financial Report 2024.pdf',
    'Employment Contract - Alice.pdf',
    'Invoice #1042.pdf',
    'Product Roadmap v3.pdf',
    'Tax Returns 2023.pdf',
    'NDA — Acme Corp.pdf',
    'Meeting Notes Jan 15.pdf',
    'Architecture Diagram.pdf',
    'User Research Report.pdf',
    'Project Scope v2.1.pdf',
    'Vendor Agreement.pdf',
    'Performance Review.pdf',
  ][i % 12],
  pageCount: [4, 12, 2, 18, 30, 6, 3, 7, 22, 11, 8, 5][i % 12],
  fileSizeBytes: [204800, 1572864, 102400, 3145728, 5242880, 512000, 153600, 819200, 4194304, 2097152, 716800, 307200][i % 12],
  status: i === 1 ? 'processing' : 'ready',
  tags: i % 3 === 0 ? ['finance', '2024'] : i % 3 === 1 ? ['hr', 'contract'] : [],
  updatedAt: new Date(Date.now() - i * 3600000 * 4).toISOString(),
  thumbnailUrl: null,
}));

function formatBytes(b: number) {
  if (b < 1048576)   return `${(b / 1024).toFixed(0)} KB`;
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`;
  return `${(b / 1073741824).toFixed(2)} GB`;
}
function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1)   return 'just now';
  if (diff < 60)  return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

// ─── Document thumbnail placeholder ─────────────────────────
function DocThumbnail({ doc, size = 48 }: { doc: typeof MOCK_DOCS[0]; size?: number }) {
  const theme = useTheme();
  return (
    <View style={[
      {
        width: size, height: size * 1.414, borderRadius: 6,
        backgroundColor: theme.colors.primaryLight,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: theme.colors.border,
      },
    ]}>
      <Text style={{ fontSize: size * 0.38 }}>📄</Text>
      {doc.pageCount > 0 && (
        <View style={{
          position: 'absolute', bottom: 3, right: 3,
          backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 3,
          paddingHorizontal: 3, paddingVertical: 1,
        }}>
          <Text style={{ color: '#fff', fontSize: 8, fontFamily: font.bold }}>{doc.pageCount}p</Text>
        </View>
      )}
    </View>
  );
}

// ─── Document row card ───────────────────────────────────────
const DocCard = React.memo(({ doc, onPress, onLongPress }: {
  doc: typeof MOCK_DOCS[0];
  onPress: () => void;
  onLongPress: () => void;
}) => {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.docCard,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, opacity: pressed ? 0.85 : 1 },
        shadow.sm,
      ]}
    >
      <DocThumbnail doc={doc} size={48} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text numberOfLines={1} style={{ fontSize: 14, fontFamily: font.medium, color: theme.colors.text }}>
          {doc.name}
        </Text>
        <Text style={{ fontSize: 12, color: theme.colors.textSecondary, fontFamily: font.regular }}>
          {doc.pageCount > 0 ? `${doc.pageCount}p · ` : ''}{formatBytes(doc.fileSizeBytes)} · {timeAgo(doc.updatedAt)}
        </Text>
        {doc.tags.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 4, flexWrap: 'wrap' }}>
            {doc.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} label={tag} color="primary" />
            ))}
            {doc.tags.length > 2 && <Badge label={`+${doc.tags.length - 2}`} color="gray" />}
          </View>
        )}
      </View>
      {doc.status !== 'ready' && (
        <Badge label={doc.status} color={doc.status === 'processing' ? 'amber' : 'danger'} />
      )}
    </Pressable>
  );
});

// ─── Screen ──────────────────────────────────────────────────
export default function HomeScreen() {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const fabScale = useRef(new Animated.Value(1)).current;

  const pressFab = () => {
    Animated.sequence([
      Animated.timing(fabScale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
      Animated.spring(fabScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ['Cancel', 'Scan Document', 'Import from Files', 'Import from Photos'], cancelButtonIndex: 0 },
        (i) => {
          if (i === 1) router.push('/(app)/scan');
        }
      );
    } else {
      Alert.alert('Add document', undefined, [
        { text: 'Scan Document', onPress: () => router.push('/(app)/scan') },
        { text: 'Import from Files', onPress: () => {} },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const showContextMenu = useCallback((doc: typeof MOCK_DOCS[0]) => {
    Alert.alert(doc.name, undefined, [
      { text: 'Open',    onPress: () => router.push(`/(app)/viewer/${doc.id}`) },
      { text: 'Rename',  onPress: () => {} },
      { text: 'Move',    onPress: () => {} },
      { text: 'Share',   onPress: () => {} },
      { text: 'Delete',  style: 'destructive', onPress: () => {} },
      { text: 'Cancel',  style: 'cancel' },
    ]);
  }, []);

  const renderDoc = useCallback(({ item }: { item: typeof MOCK_DOCS[0] }) => (
    <DocCard
      doc={item}
      onPress={() => router.push(`/(app)/viewer/${item.id}`)}
      onLongPress={() => showContextMenu(item)}
    />
  ), [showContextMenu]);

  const keyExtractor = useCallback((item: typeof MOCK_DOCS[0]) => item.id, []);

  const ListHeader = useMemo(() => (
    <View>
      {/* Branding Header */}
      <View style={styles.brandingHeader}>
        <View style={[styles.brandingLogo, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.brandingIcon}>📄</Text>
        </View>
        <Text style={[styles.brandingText, { color: theme.colors.text }]}>The Digital Atelier</Text>
      </View>

      {/* Greeting + storage */}
      <View style={styles.greeting}>
        <View>
          <Text style={[styles.greetText, { color: theme.colors.textSecondary }]}>Workspace</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(app)/profile')}
          style={[styles.storagePill, { backgroundColor: theme.colors.surfaceAlt }]}
        >
          <Text style={{ fontSize: 11, fontFamily: font.medium, color: theme.colors.textSecondary }}>
            2.4 MB / 100 MB
          </Text>
        </Pressable>
      </View>

      {/* Search bar */}
      <Pressable
        onPress={() => router.push('/(app)/search')}
        style={[styles.searchBar, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
      >
        <Text style={{ fontSize: 16, color: theme.colors.textMuted }}>🔍</Text>
        <Text style={{ flex: 1, color: theme.colors.textMuted, fontFamily: font.regular, fontSize: 15 }}>
          Search documents…
        </Text>
      </Pressable>

      {/* Folders row */}
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Folders</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
        {MOCK_FOLDERS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => router.push(`/(app)/folders?id=${f.id}`)}
            style={({ pressed }) => [
              styles.folderChip,
              { backgroundColor: f.color + '18', borderColor: f.color + '44', opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: f.color }} />
            <Text style={{ color: f.color, fontFamily: font.medium, fontSize: 13 }}>{f.name}</Text>
            <Text style={{ color: f.color + 'AA', fontFamily: font.regular, fontSize: 11 }}>{f.count}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Quick Tools */}
      <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24 }]}>Quick Tools</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
        {[
          { id: 'split',    icon: '✂️', label: 'Split' },
          { id: 'convert',  icon: '🔄', label: 'Convert' },
          { id: 'merge',    icon: '🔗', label: 'Merge' },
          { id: 'compress', icon: '🗜️', label: 'Compress' },
        ].map((t) => (
          <Pressable
            key={t.id}
            onPress={() => router.push({ pathname: '/(app)/tools', params: { tool: t.id } })}
            style={({ pressed }) => [
              styles.toolChip,
              { backgroundColor: theme.colors.surfaceAlt, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={{ fontSize: 20 }}>{t.icon}</Text>
            <Text style={{ color: theme.colors.text, fontFamily: font.medium, fontSize: 13 }}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Recent PDFs */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>Recent</Text>
        <Pressable><Text style={{ color: theme.colors.primary, fontSize: 13, fontFamily: font.medium }}>See all</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
        {MOCK_DOCS.slice(0, 4).map((doc) => (
          <Pressable
            key={doc.id}
            onPress={() => router.push(`/(app)/viewer/${doc.id}`)}
            style={{ gap: 6 }}
          >
            <DocThumbnail doc={doc} size={64} />
            <Text numberOfLines={2} style={{ fontSize: 11, fontFamily: font.medium, color: theme.colors.text, width: 64 * 0.707 + 8 }}>
              {doc.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>Digital Artifacts</Text>
        <Pressable style={styles.sortBtn}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 18 }}>⇅</Text>
        </Pressable>
      </View>
    </View>
  ), [theme]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FlatList
        data={MOCK_DOCS}
        keyExtractor={keyExtractor}
        renderItem={renderDoc}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={[
          styles.list,
          { paddingTop: insets.top + 8, paddingBottom: 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => { setLoading(true); setTimeout(() => setLoading(false), 1200); }}
            tintColor={theme.colors.primary}
          />
        }
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={5}
        ListEmptyComponent={
          <EmptyState
            icon={<Text style={{ fontSize: 56 }}>📂</Text>}
            title="No documents yet"
            subtitle="Import a PDF or scan a document to get started"
            action={<Button title="Import PDF" onPress={() => {}} />}
          />
        }
      />

      {/* FAB */}
      <Animated.View style={[styles.fab, { bottom: insets.bottom + 72, transform: [{ scale: fabScale }] }]}>
        <Pressable
          onPress={pressFab}
          style={[styles.fabBtn, { backgroundColor: theme.colors.primary }, shadow.lg]}
        >
          <Text style={styles.fabIcon}>+</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  list:        { paddingHorizontal: 16, gap: 10 },
  brandingHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24, paddingHorizontal: 0 },
  brandingLogo: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  brandingIcon: { fontSize: 16 },
  brandingText: { fontSize: 18, fontFamily: font.bold, letterSpacing: -0.5 },
  greeting:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingHorizontal: 0 },
  greetText:   { fontSize: 14, fontFamily: font.semibold, textTransform: 'uppercase', letterSpacing: 1 },
  greetSub:    { fontSize: 14, fontFamily: font.regular, marginTop: 2 },
  storagePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full },
  searchBar:   {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    height: 46, paddingHorizontal: 14, borderRadius: radius.lg,
    borderWidth: 1, marginBottom: 20,
  },
  sectionTitle: { fontSize: 17, fontFamily: font.semibold, marginBottom: 12, paddingHorizontal: 0 },
  sectionRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 12 },
  folderChip:   { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1 },
  toolChip:     { alignItems: 'center', justifyContent: 'center', gap: 6, width: 84, height: 84, borderRadius: radius.xl },
  sortBtn:      { padding: 4 },
  docCard:      {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: radius.lg, borderWidth: 1,
  },
  fab:  { position: 'absolute', right: 20 },
  fabBtn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  fabIcon: { color: palette.white, fontSize: 28, fontFamily: font.bold, lineHeight: 32 },
});
