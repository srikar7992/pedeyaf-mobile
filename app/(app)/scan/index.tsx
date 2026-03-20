// app/(app)/scan/index.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, Animated, Easing, Pressable,
  ScrollView, StyleSheet, Text, View, Image,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { font, palette, radius, shadow, useTheme } from '../../../src/lib/theme';
import { Button } from '../../../src/components/ui';

type Stage = 'camera' | 'review';
type Scan = { uri: string; id: string };

// ─── Animated corner markers ─────────────────────────────────
function EdgeOverlay({ detected }: { detected: boolean }) {
  const theme = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.02, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1,    duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);

  const color = detected ? theme.colors.primary : 'rgba(255,255,255,0.8)';
  const corners: Array<[number, number, 'tl' | 'tr' | 'bl' | 'br']> = [
    [0, 0, 'tl'], [1, 0, 'tr'], [0, 1, 'bl'], [1, 1, 'br'],
  ];

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]} pointerEvents="none">
      {/* Dashed border */}
      <View style={[
        StyleSheet.absoluteFill,
        {
          margin: 40, borderWidth: 1.5,
          borderColor: detected ? theme.colors.primary + 'AA' : 'rgba(255,255,255,0.3)',
          borderStyle: 'dashed', borderRadius: radius.sm,
        },
      ]} />
      {/* L-shaped corners */}
      {corners.map(([x, y, key]) => (
        <View key={key} style={{
          position: 'absolute',
          left:  x === 0 ? 40 - 2 : undefined,
          right: x === 1 ? 40 - 2 : undefined,
          top:   y === 0 ? 40 - 2 : undefined,
          bottom:y === 1 ? 40 - 2 : undefined,
          width: 22, height: 22,
          borderColor: color, borderWidth: 3,
          borderTopWidth:    y === 0 ? 3 : 0,
          borderBottomWidth: y === 1 ? 3 : 0,
          borderLeftWidth:   x === 0 ? 3 : 0,
          borderRightWidth:  x === 1 ? 3 : 0,
        }} />
      ))}
    </Animated.View>
  );
}

// ─── Review screen ────────────────────────────────────────────
function ReviewScreen({ scans, onAddMore, onDiscard, onSave }: {
  scans: Scan[];
  onAddMore: () => void;
  onDiscard: () => void;
  onSave: (name: string) => void;
}) {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const [order, setOrder]   = useState(scans.map((_, i) => i));
  const [saving, setSaving] = useState(false);

  const reorder = (from: number, to: number) => {
    setOrder((prev) => {
      const next = [...prev];
      next.splice(to, 0, next.splice(from, 1)[0]!);
      return next;
    });
  };

  const handleSave = () => {
    Alert.prompt('Name your PDF', 'Enter a name for the scanned document', (name) => {
      if (name?.trim()) {
        setSaving(true);
        setTimeout(() => {
          onSave(name.trim());
          setSaving(false);
        }, 1200);
      }
    }, 'plain-text', `Scan ${new Date().toLocaleDateString()}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Header */}
      <View style={[styles.reviewHeader, { paddingTop: insets.top + 8 }]}>
        <Text style={{ fontSize: 18, fontFamily: font.semibold, color: theme.colors.text }}>
          {scans.length} page{scans.length !== 1 ? 's' : ''} scanned
        </Text>
        <Pressable onPress={onAddMore}>
          <Text style={{ color: theme.colors.primary, fontFamily: font.medium }}>+ Add page</Text>
        </Pressable>
      </View>
      <Text style={{ color: theme.colors.textSecondary, fontSize: 13, fontFamily: font.regular, paddingHorizontal: 16, marginBottom: 12 }}>
        Tap and hold a page to drag and reorder
      </Text>

      {/* Page grid */}
      <ScrollView contentContainerStyle={styles.grid}>
        {order.map((originalIdx, displayIdx) => {
          const scan = scans[originalIdx]!;
          return (
            <View key={scan.id} style={styles.thumbWrap}>
              {scan.uri ? (
                <Image source={{ uri: scan.uri }} style={styles.thumb} resizeMode="cover" />
              ) : (
                <View style={[styles.thumb, { backgroundColor: theme.colors.primaryLight, alignItems: 'center', justifyContent: 'center' }]}>
                  <Text style={{ fontSize: 28 }}>📄</Text>
                </View>
              )}
              <View style={styles.pageNumBadge}>
                <Text style={{ color: '#fff', fontSize: 10, fontFamily: font.bold }}>{displayIdx + 1}</Text>
              </View>
              <Pressable
                style={styles.removeBtn}
                onPress={() => Alert.alert('Remove?', undefined, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Remove', style: 'destructive', onPress: () => setOrder((o) => o.filter((_, i) => i !== displayIdx)) },
                ])}
              >
                <Text style={{ color: '#fff', fontSize: 11, fontFamily: font.bold }}>✕</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {/* Footer actions */}
      <View style={[styles.reviewFooter, { paddingBottom: insets.bottom + 12 }]}>
        <Button title="Discard" variant="ghost" onPress={onDiscard} style={{ flex: 0 }} />
        <Button
          title={saving ? 'Saving…' : `Save PDF (${scans.length}p)`}
          onPress={handleSave}
          loading={saving}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────
export default function ScanScreen() {
  const theme   = useTheme();
  const insets  = useSafeAreaInsets();
  const device  = useCameraDevice('back');
  const cameraRef = useRef<Camera>(null);
  const [stage,    setStage]   = useState<Stage>('camera');
  const [scans,    setScans]   = useState<Scan[]>([]);
  const [detected, setDetected] = useState(false);
  const [flash,    setFlash]   = useState<'off' | 'on'>('off');
  const [capturing, setCapturing] = useState(false);
  const shutterScale = useRef(new Animated.Value(1)).current;

  // Simulate edge detection pulse
  useEffect(() => {
    const id = setInterval(() => setDetected((d) => !d), 2000);
    return () => clearInterval(id);
  }, []);

  const capture = useCallback(async () => {
    if (!cameraRef.current || capturing) return;
    Animated.sequence([
      Animated.timing(shutterScale, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(shutterScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePhoto({ flash });
      setScans((prev) => [...prev, { uri: `file://${photo.path}`, id: Date.now().toString() }]);
    } catch {
      // camera not available in simulator
      setScans((prev) => [...prev, { uri: '', id: Date.now().toString() }]);
    } finally {
      setCapturing(false);
    }
  }, [capturing, flash, shutterScale]);

  if (stage === 'review') {
    return (
      <ReviewScreen
        scans={scans}
        onAddMore={() => setStage('camera')}
        onDiscard={() => { setScans([]); setStage('camera'); }}
        onSave={() => {
          setScans([]);
          setStage('camera');
          router.push('/(app)/home');
        }}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {/* Camera */}
      {device ? (
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive
          photo
          enableZoomGesture
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ color: '#888', fontSize: 16 }}>Camera unavailable in simulator</Text>
        </View>
      )}

      {/* Edge overlay */}
      <EdgeOverlay detected={detected} />

      {/* Top bar */}
      <View style={[styles.camTop, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.camBtn}>
          <Text style={styles.camIcon}>✕</Text>
        </Pressable>
        <Text style={{ color: '#fff', fontFamily: font.semibold, fontSize: 16 }}>
          Scan Document
        </Text>
        <Pressable onPress={() => setFlash((f) => f === 'off' ? 'on' : 'off')} style={styles.camBtn}>
          <Text style={styles.camIcon}>{flash === 'off' ? '⚡' : '🔦'}</Text>
        </Pressable>
      </View>

      {/* Hint */}
      <View style={styles.hintWrap}>
        <Text style={{ color: detected ? '#A5B4FC' : 'rgba(255,255,255,0.7)', fontFamily: font.medium, fontSize: 14 }}>
          {detected ? 'Hold still…' : 'Position document in frame'}
        </Text>
      </View>

      {/* Bottom controls */}
      <View style={[styles.camBottom, { paddingBottom: insets.bottom + 16 }]}>
        {/* Thumbnail strip */}
        <ScrollView horizontal style={{ maxWidth: 200 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 4 }}>
          {scans.slice(-5).map((scan, i) => (
            <View key={scan.id} style={styles.scanThumb}>
              {scan.uri ? (
                <Image source={{ uri: scan.uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              ) : (
                <View style={{ width: '100%', height: '100%', backgroundColor: '#333', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 16 }}>📄</Text>
                </View>
              )}
            </View>
          ))}
          {scans.length > 5 && (
            <View style={[styles.scanThumb, { backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={{ color: '#fff', fontFamily: font.bold, fontSize: 12 }}>+{scans.length - 5}</Text>
            </View>
          )}
        </ScrollView>

        {/* Shutter */}
        <Animated.View style={{ transform: [{ scale: shutterScale }] }}>
          <Pressable onPress={capture} disabled={capturing} style={styles.shutter}>
            <View style={styles.shutterInner} />
          </Pressable>
        </Animated.View>

        {/* Done button */}
        {scans.length > 0 ? (
          <Pressable
            onPress={() => setStage('review')}
            style={[styles.doneBtn, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
          >
            <Text style={{ color: '#fff', fontFamily: font.semibold, fontSize: 13 }}>
              Done ({scans.length})
            </Text>
          </Pressable>
        ) : <View style={{ width: 80 }} />}
      </View>

      {/* Count badge */}
      {scans.length > 0 && (
        <View style={[styles.countBadge, { top: insets.top + 60 }]}>
          <Text style={{ color: '#fff', fontFamily: font.bold, fontSize: 11 }}>{scans.length}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  camTop:      { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12 },
  camBtn:      { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  camIcon:     { color: '#fff', fontSize: 18 },
  hintWrap:    { position: 'absolute', top: '55%', left: 0, right: 0, alignItems: 'center' },
  camBottom:   { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16 },
  shutter:     { width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  shutterInner:{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
  doneBtn:     { borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 10 },
  scanThumb:   { width: 44, height: 58, borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  countBadge:  { position: 'absolute', right: 16, width: 24, height: 24, borderRadius: 12, backgroundColor: palette.indigo600, alignItems: 'center', justifyContent: 'center' },
  // Review styles
  reviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  grid:         { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8, gap: 8, paddingBottom: 80 },
  thumbWrap:    { width: '48%', aspectRatio: 0.707, borderRadius: radius.md, overflow: 'hidden' },
  thumb:        { width: '100%', height: '100%' },
  pageNumBadge: { position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  removeBtn:    { position: 'absolute', top: 6, right: 6, backgroundColor: 'rgba(220,38,38,0.85)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  reviewFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB', backgroundColor: 'rgba(255,255,255,0.96)' },
});
