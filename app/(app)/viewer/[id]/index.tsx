// app/(app)/viewer/[id]/index.tsx
import React, { useCallback, useRef, useState } from 'react';
import {
  Alert, Animated, Easing, Pressable, Share,
  StyleSheet, Text, View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
// @ts-ignore
import Pdf from 'react-native-pdf';
import { font, palette, radius, shadow, useTheme } from '../../../../src/lib/theme';
import { BottomSheet, Button } from '../../../../src/components/ui';

const MOCK_DOC = {
  name: 'Q3 Financial Report 2024.pdf',
  downloadUrl: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
  pageCount: 47,
};

const ANNOTATION_COLORS = ['#FACC15', '#4ADE80', '#F472B6', '#60A5FA', '#F87171'];

export default function ViewerScreen() {
  const theme      = useTheme();
  const insets     = useSafeAreaInsets();
  const { id }     = useLocalSearchParams<{ id: string }>();

  const [currentPage, setCurrentPage]   = useState(1);
  const [totalPages,  setTotalPages]    = useState(0);
  const [toolbarsVisible, setVisible]   = useState(true);
  const [annotating,  setAnnotating]    = useState(false);
  const [activeColor, setActiveColor]   = useState(ANNOTATION_COLORS[0]!);
  const [bookmarked,  setBookmarked]    = useState(false);
  const [showMore,    setShowMore]      = useState(false);
  const toolbarOpacity = useRef(new Animated.Value(1)).current;
  const hideTimer  = useRef<any>(null);

  const showToolbars = useCallback(() => {
    clearTimeout(hideTimer.current);
    setVisible(true);
    Animated.timing(toolbarOpacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    hideTimer.current = setTimeout(() => {
      Animated.timing(toolbarOpacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(
        () => setVisible(false)
      );
    }, 3000);
  }, [toolbarOpacity]);

  React.useEffect(() => { showToolbars(); }, [showToolbars]);

  const handleShare = async () => {
    await Share.share({ message: MOCK_DOC.downloadUrl, title: MOCK_DOC.name });
  };

  const handlePageJump = () => {
    Alert.prompt(
      'Go to page',
      `Enter page number (1–${totalPages})`,
      (val) => {
        const n = parseInt(val, 10);
        if (!isNaN(n) && n >= 1 && n <= totalPages) {
          // react-native-pdf page navigation via ref would go here
        }
      },
      'plain-text',
      String(currentPage),
      'number-pad',
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: '#1a1a1a' }}>

        {/* PDF */}
        <Pressable style={StyleSheet.absoluteFill} onPress={showToolbars}>
          <Pdf
            source={{ uri: MOCK_DOC.downloadUrl, cache: true }}
            style={StyleSheet.absoluteFill}
            fitPolicy={0}
            minScale={0.5}
            maxScale={4}
            spacing={6}
            onLoadComplete={(pages) => setTotalPages(pages)}
            onPageChanged={(page) => setCurrentPage(page)}
            onError={() => {}}
          />
        </Pressable>

        {/* Top toolbar */}
        {toolbarsVisible && (
          <Animated.View style={[
            styles.topBar,
            { paddingTop: insets.top + 4, backgroundColor: 'rgba(0,0,0,0.72)', opacity: toolbarOpacity },
          ]}>
            <Pressable onPress={() => router.back()} style={styles.toolBtn} hitSlop={8}>
              <Text style={styles.toolIcon}>‹</Text>
            </Pressable>

            <Text numberOfLines={1} style={styles.docTitle}>{MOCK_DOC.name}</Text>

            <View style={{ flexDirection: 'row', gap: 4 }}>
              <Pressable
                onPress={() => setBookmarked((b) => !b)}
                style={[styles.toolBtn, bookmarked && { backgroundColor: 'rgba(99,102,241,0.4)' }]}
              >
                <Text style={styles.toolIcon}>{bookmarked ? '🔖' : '🏷️'}</Text>
              </Pressable>
              <Pressable onPress={handleShare} style={styles.toolBtn}>
                <Text style={styles.toolIcon}>↑</Text>
              </Pressable>
              <Pressable onPress={() => setShowMore(true)} style={styles.toolBtn}>
                <Text style={styles.toolIcon}>⋯</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {/* Bottom toolbar */}
        {toolbarsVisible && (
          <Animated.View style={[
            styles.bottomBar,
            { paddingBottom: insets.bottom + 8, backgroundColor: 'rgba(0,0,0,0.72)', opacity: toolbarOpacity },
          ]}>
            {/* Annotation toggle */}
            <Pressable
              onPress={() => setAnnotating((a) => !a)}
              style={[styles.toolBtn, annotating && { backgroundColor: 'rgba(99,102,241,0.4)' }]}
            >
              <Text style={styles.toolIcon}>✏️</Text>
            </Pressable>

            {/* Page indicator (tappable) */}
            <Pressable onPress={handlePageJump} style={styles.pageBtn}>
              <Text style={styles.pageText}>{currentPage} / {totalPages || '?'}</Text>
            </Pressable>

            {/* Highlight toggle */}
            <Pressable
              onPress={() => setAnnotating((a) => !a)}
              style={styles.toolBtn}
            >
              <Text style={styles.toolIcon}>🖊</Text>
            </Pressable>
          </Animated.View>
        )}

        {/* Annotation color palette */}
        {annotating && (
          <View style={[styles.palette, { bottom: insets.bottom + 70 }]}>
            {ANNOTATION_COLORS.map((c) => (
              <Pressable
                key={c}
                onPress={() => setActiveColor(c)}
                style={[
                  styles.colorDot,
                  { backgroundColor: c, transform: [{ scale: activeColor === c ? 1.25 : 1 }], borderWidth: activeColor === c ? 2 : 0, borderColor: '#fff' },
                ]}
              />
            ))}
            <Pressable style={[styles.colorDot, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
              <Text style={{ fontSize: 12 }}>⌫</Text>
            </Pressable>
          </View>
        )}

        {/* Page pill (always visible) */}
        {totalPages > 0 && (
          <View style={[styles.pagePill, { bottom: insets.bottom + 66 }]}>
            <Text style={{ color: '#fff', fontSize: 12, fontFamily: font.medium }}>
              {currentPage} / {totalPages}
            </Text>
          </View>
        )}
      </View>

      {/* More options sheet */}
      <BottomSheet visible={showMore} onClose={() => setShowMore(false)} title={MOCK_DOC.name} snapPoint={0.45}>
        <View style={{ paddingHorizontal: 20, gap: 4 }}>
          {['Rename', 'Move to folder', 'Compress', 'Password protect', 'Delete'].map((action, i) => (
            <Pressable
              key={action}
              onPress={() => { setShowMore(false); }}
              style={({ pressed }) => [
                styles.sheetRow,
                { borderBottomColor: '#E5E7EB', opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={{ fontSize: 16, color: i === 4 ? '#EF4444' : '#111827', fontFamily: font.regular }}>
                {action}
              </Text>
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  topBar:    {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingBottom: 12,
  },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12,
  },
  toolBtn:   { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  toolIcon:  { color: '#fff', fontSize: 18, fontFamily: font.bold },
  docTitle:  { flex: 1, color: '#fff', fontFamily: font.medium, fontSize: 14 },
  pageBtn:   { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: radius.full, paddingHorizontal: 16, paddingVertical: 8 },
  pageText:  { color: '#fff', fontFamily: font.medium, fontSize: 14 },
  pagePill:  {
    position: 'absolute', alignSelf: 'center', left: undefined, right: undefined,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: radius.full,
    paddingHorizontal: 14, paddingVertical: 6, alignItems: 'center',
  },
  palette:   { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 10, alignItems: 'center' },
  colorDot:  { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  sheetRow:  { paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
});
