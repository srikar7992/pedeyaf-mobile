// app/(app)/search.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList, Pressable, ScrollView, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { font, radius, useTheme } from '../../src/lib/theme';
import { Skeleton } from '../../src/components/ui';

const HISTORY_KEY = 'pedeyaf_search_history';
const MAX_HISTORY = 8;

const MOCK_RESULTS = [
  { id: 'r1', name: 'Q3 Financial Report.pdf', snippet: 'Total revenue for Q3 reached <em>$2.4M</em> exceeding projections by 12%', type: 'content' },
  { id: 'r2', name: 'Invoice #1042.pdf',        snippet: 'Due date: January 15, 2024. Amount: <em>$3,200</em>',                    type: 'content' },
  { id: 'r3', name: 'Contract - Acme Corp.pdf', snippet: null,                                                                     type: 'name'    },
];

function HighlightedText({ text, style }: { text: string; style?: object }) {
  const theme  = useTheme();
  const parts  = text.split(/(<em>.*?<\/em>)/g);
  return (
    <Text style={style}>
      {parts.map((p, i) => {
        const match = p.match(/^<em>(.*)<\/em>$/);
        return match
          ? <Text key={i} style={{ color: theme.colors.primary, fontFamily: font.semibold }}>{match[1]}</Text>
          : <Text key={i}>{p}</Text>;
      })}
    </Text>
  );
}

export default function SearchScreen() {
  const theme   = useTheme();
  const insets  = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const [query,    setQuery]   = useState('');
  const [loading,  setLoading] = useState(false);
  const [results,  setResults] = useState<typeof MOCK_RESULTS>([]);
  const [history,  setHistory] = useState<string[]>([]);
  const debounceRef = useRef<any>(null);

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then((v) => {
      if (v) setHistory(JSON.parse(v));
    });
    setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  const saveToHistory = useCallback(async (q: string) => {
    const updated = [q, ...history.filter((h) => h !== q)].slice(0, MAX_HISTORY);
    setHistory(updated);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  }, [history]);

  const doSearch = useCallback(async (q: string) => {
    if (q.trim().length < 2) { setResults([]); setLoading(false); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600)); // mock debounced search
    setResults(MOCK_RESULTS.filter((r) =>
      r.name.toLowerCase().includes(q.toLowerCase()) ||
      (r.snippet ?? '').toLowerCase().includes(q.toLowerCase())
    ));
    setLoading(false);
    saveToHistory(q.trim());
  }, [saveToHistory]);

  const handleChange = useCallback((val: string) => {
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (!val.trim()) { setResults([]); setLoading(false); return; }
    setLoading(true);
    debounceRef.current = setTimeout(() => doSearch(val), 300);
  }, [doSearch]);

  const clearHistory = async () => {
    setHistory([]);
    await AsyncStorage.removeItem(HISTORY_KEY);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background, paddingTop: insets.top + 8 }]}>
      {/* Search bar */}
      <View style={styles.bar}>
        <View style={[styles.inputWrap, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={{ fontSize: 16 }}>🔍</Text>
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={handleChange}
            placeholder="Search documents…"
            placeholderTextColor={theme.colors.textMuted}
            style={[styles.input, { color: theme.colors.text }]}
            returnKeyType="search"
            onSubmitEditing={() => doSearch(query)}
            clearButtonMode="never"
          />
          {query.length > 0 && (
            <Pressable onPress={() => { setQuery(''); setResults([]); setLoading(false); }} hitSlop={8}>
              <Text style={{ color: theme.colors.textMuted, fontSize: 18, fontFamily: font.bold }}>✕</Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => router.back()} style={{ padding: 8 }}>
          <Text style={{ color: theme.colors.primary, fontFamily: font.medium, fontSize: 15 }}>Cancel</Text>
        </Pressable>
      </View>

      {/* Loading skeletons */}
      {loading && (
        <View style={{ padding: 16, gap: 16 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ gap: 8 }}>
              <Skeleton width="60%" height={14} />
              <Skeleton width="90%" height={12} />
              <Skeleton width="75%" height={12} />
            </View>
          ))}
        </View>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/(app)/viewer/${item.id}`)}
              style={({ pressed }) => [
                styles.resultCard,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Text style={{ fontSize: 18 }}>📄</Text>
                <HighlightedText
                  text={item.name.replace(query, `<em>${query}</em>`)}
                  style={{ flex: 1, fontSize: 14, fontFamily: font.medium, color: theme.colors.text }}
                />
              </View>
              {item.snippet && (
                <HighlightedText
                  text={item.snippet}
                  style={{ fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18 }}
                />
              )}
              {item.type === 'content' && (
                <Text style={{ fontSize: 11, color: theme.colors.textMuted, marginTop: 4, fontFamily: font.regular }}>
                  Inside PDF
                </Text>
              )}
            </Pressable>
          )}
        />
      )}

      {/* Empty result */}
      {!loading && query.length >= 2 && results.length === 0 && (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Text style={{ fontSize: 40 }}>🔍</Text>
          <Text style={{ fontSize: 17, fontFamily: font.semibold, color: theme.colors.text }}>
            No results for "{query}"
          </Text>
          <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>
            Try different keywords
          </Text>
        </View>
      )}

      {/* Recent history */}
      {query.length === 0 && history.length > 0 && (
        <ScrollView style={{ flex: 1 }}>
          <View style={[styles.historyHeader, { borderBottomColor: theme.colors.border }]}>
            <Text style={{ fontFamily: font.semibold, color: theme.colors.text, fontSize: 15 }}>
              Recent searches
            </Text>
            <Pressable onPress={clearHistory}>
              <Text style={{ color: theme.colors.primary, fontFamily: font.medium, fontSize: 13 }}>
                Clear
              </Text>
            </Pressable>
          </View>
          {history.map((h) => (
            <Pressable
              key={h}
              onPress={() => { setQuery(h); doSearch(h); }}
              style={[styles.historyRow, { borderBottomColor: theme.colors.border }]}
            >
              <Text style={{ fontSize: 16 }}>🕐</Text>
              <Text style={{ flex: 1, color: theme.colors.text, fontFamily: font.regular, fontSize: 15 }}>{h}</Text>
              <Pressable onPress={() => {
                const next = history.filter((x) => x !== h);
                setHistory(next);
                AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
              }} hitSlop={8}>
                <Text style={{ color: theme.colors.textMuted }}>✕</Text>
              </Pressable>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:        { flex: 1 },
  bar:         { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  inputWrap:   { flex: 1, flexDirection: 'row', alignItems: 'center', height: 44, borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: 12, gap: 8 },
  input:       { flex: 1, fontSize: 15, fontFamily: font.regular, paddingVertical: 0 },
  resultCard:  { padding: 14, borderRadius: radius.lg, borderWidth: 1 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  historyRow:  { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
