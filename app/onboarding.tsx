// app/onboarding.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated, Dimensions, Easing, Pressable, ScrollView,
  StyleSheet, Text, View,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, useTheme } from '../src/lib/theme';
import { Button } from '../src/components/ui';

const { width: W } = Dimensions.get('window');
const ONBOARDING_KEY = 'pedeyaf_onboarding_done';

// ─── Slide illustrations (pure View shapes) ──────────────────
function ScanIllustration({ anim }: { anim: Animated.Value }) {
  const theme = useTheme();
  const scanLineY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineY, { toValue: 120, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scanLineY, { toValue: 0,   duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scanLineY]);

  return (
    <Animated.View style={{ alignItems: 'center', opacity: anim }}>
      {/* Document */}
      <View style={{
        width: 140, height: 180, backgroundColor: theme.colors.surface,
        borderRadius: radius.md, borderWidth: 1.5, borderColor: theme.colors.border,
        overflow: 'hidden', ...styles.shadow,
      }}>
        {/* Lines on document */}
        {[20, 40, 60, 80, 100, 120].map((top) => (
          <View key={top} style={{
            position: 'absolute', top, left: 16, right: 16,
            height: 2, borderRadius: 1,
            backgroundColor: top === 40 ? theme.colors.primaryLight : theme.colors.border,
            opacity: top === 40 ? 1 : 0.6,
          }} />
        ))}
        {/* Scan line */}
        <Animated.View style={{
          position: 'absolute', left: 0, right: 0,
          height: 2, backgroundColor: theme.colors.primary,
          opacity: 0.8, transform: [{ translateY: scanLineY }],
        }} />
        {/* Scan glow */}
        <Animated.View style={{
          position: 'absolute', left: 0, right: 0, height: 30,
          backgroundColor: theme.colors.primary,
          opacity: 0.06, transform: [{ translateY: scanLineY }],
        }} />
      </View>
      {/* Corner markers */}
      {[[-8, -8], [-8, 128], [128, -8], [128, 128]].map(([x, y], i) => (
        <View key={i} style={{
          position: 'absolute', width: 18, height: 18,
          borderColor: theme.colors.primary, borderWidth: 2.5,
          borderBottomWidth: i < 2 ? 0 : 2.5,
          borderTopWidth:    i < 2 ? 2.5 : 0,
          borderRightWidth:  i % 2 === 0 ? 0 : 2.5,
          borderLeftWidth:   i % 2 === 0 ? 2.5 : 0,
          top: 30 + y, left: W / 2 - 70 + x,
        }} />
      ))}
    </Animated.View>
  );
}

function FolderIllustration({ anim }: { anim: Animated.Value }) {
  const theme = useTheme();
  const FOLDERS = [
    { color: '#6366F1', label: 'Work', x: 0,   y: 0 },
    { color: '#22C55E', label: 'Personal', x: 85,  y: 0 },
    { color: '#F59E0B', label: 'Finance', x: 0,   y: 100 },
    { color: '#EF4444', label: 'Travel', x: 85,  y: 100 },
  ];
  return (
    <Animated.View style={{ alignItems: 'center', opacity: anim }}>
      <View style={{ width: 170, height: 200, position: 'relative' }}>
        {FOLDERS.map((f, i) => (
          <View key={i} style={{
            position: 'absolute', left: f.x, top: f.y,
            width: 76, height: 88, borderRadius: radius.md,
            backgroundColor: f.color + '22',
            borderWidth: 1.5, borderColor: f.color + '66',
            padding: 10, alignItems: 'center', justifyContent: 'flex-end',
          }}>
            <View style={{
              position: 'absolute', top: -1, left: 8,
              width: 28, height: 8, borderTopLeftRadius: 4, borderTopRightRadius: 4,
              backgroundColor: f.color + '88',
            }} />
            <Text style={{ fontSize: 20 }}>📁</Text>
            <Text style={{ fontSize: 11, fontFamily: font.medium, color: f.color, marginTop: 4 }}>
              {f.label}
            </Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

function AIIllustration({ anim }: { anim: Animated.Value }) {
  const theme = useTheme();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.08, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View style={{ alignItems: 'center', opacity: anim }}>
      <Animated.View style={{
        width: 120, height: 120, borderRadius: 60,
        backgroundColor: theme.colors.primaryLight,
        alignItems: 'center', justifyContent: 'center',
        transform: [{ scale: pulse }],
      }}>
        {/* Outer ring */}
        <View style={{
          position: 'absolute', width: 150, height: 150, borderRadius: 75,
          borderWidth: 1, borderColor: theme.colors.primary + '30',
        }} />
        <Text style={{ fontSize: 52 }}>✨</Text>
      </Animated.View>
      {/* Floating tags */}
      {[
        { label: 'Invoice',  top: -20, right: -20 },
        { label: 'AI Tagged', top: 100, right: -30 },
        { label: 'Summary', top: 50,  left: -40 },
      ].map((tag) => (
        <View key={tag.label} style={[
          {
            position: 'absolute', paddingHorizontal: 10, paddingVertical: 4,
            backgroundColor: theme.colors.surface, borderRadius: radius.full,
            borderWidth: 1, borderColor: theme.colors.border,
          },
          { top: tag.top, right: (tag as any).right, left: (tag as any).left },
        ]}>
          <Text style={{ fontSize: 11, fontFamily: font.medium, color: theme.colors.primary }}>
            {tag.label}
          </Text>
        </View>
      ))}
    </Animated.View>
  );
}

// ─── Slides data ─────────────────────────────────────────────
const SLIDES = [
  {
    key: 'scan',
    title: 'Scan anything',
    subtitle: 'Point your camera at any document. PeDeYaf detects edges, crops, and creates a perfect PDF in seconds.',
    Illustration: ScanIllustration,
  },
  {
    key: 'organize',
    title: 'Organize your way',
    subtitle: 'Folders, tags, and powerful search keep thousands of documents instantly reachable.',
    Illustration: FolderIllustration,
  },
  {
    key: 'ai',
    title: 'AI-powered',
    subtitle: 'Automatic tagging, OCR search, and one-tap summarization — your documents work smarter.',
    Illustration: AIIllustration,
  },
] as const;

// ─── Screen ──────────────────────────────────────────────────
export default function OnboardingScreen() {
  const theme   = useTheme();
  const insets  = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const slideAnims = useRef(SLIDES.map((_, i) =>
    new Animated.Value(i === 0 ? 1 : 0)
  )).current;

  const goTo = useCallback((index: number) => {
    scrollRef.current?.scrollTo({ x: index * W, animated: true });
    Animated.parallel(
      slideAnims.map((a, i) =>
        Animated.timing(a, {
          toValue: i === index ? 1 : 0,
          duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true,
        })
      )
    ).start();
    setCurrentIndex(index);
  }, [slideAnims]);

  const finish = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, '1');
    router.replace('/(auth)/phone');
  }, []);

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      {/* Skip button */}
      {!isLast && (
        <Pressable
          onPress={finish}
          style={[styles.skip, { top: insets.top + 12 }]}
        >
          <Text style={{ color: theme.colors.textSecondary, fontFamily: font.medium, fontSize: 14 }}>
            Skip
          </Text>
        </Pressable>
      )}

      {/* Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal pagingEnabled scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      >
        {SLIDES.map((slide, i) => (
          <View key={slide.key} style={[styles.slide, { width: W }]}>
            <View style={styles.illustration}>
              <slide.Illustration anim={slideAnims[i]!} />
            </View>
            <View style={styles.copy}>
              <Text style={[styles.title, { color: theme.colors.text }]}>{slide.title}</Text>
              <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{slide.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom controls */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <Pressable key={i} onPress={() => goTo(i)}>
              <Animated.View style={[
                styles.dot,
                {
                  backgroundColor: theme.colors.primary,
                  opacity: slideAnims[i],
                  width: currentIndex === i ? 24 : 8,
                },
              ]} />
            </Pressable>
          ))}
        </View>

        {isLast ? (
          <Button title="Get Started" onPress={finish} fullWidth size="lg" style={{ marginTop: 24 }} />
        ) : (
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
            {currentIndex > 0 && (
              <Button title="Back" variant="secondary" onPress={() => goTo(currentIndex - 1)} style={{ flex: 1 }} />
            )}
            <Button title="Next" onPress={() => goTo(currentIndex + 1)} style={{ flex: 1 }} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root:  { flex: 1 },
  skip:  { position: 'absolute', right: 20, zIndex: 10, padding: 8 },
  slide: { paddingHorizontal: 32 },
  illustration: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  copy:  { paddingBottom: 40, gap: 14 },
  title: { fontSize: 28, fontFamily: font.bold, lineHeight: 36, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, fontFamily: font.regular, lineHeight: 26 },
  bottom: { paddingHorizontal: 24 },
  dots:  { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot:   { height: 8, borderRadius: 4 },
  shadow: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 6,
  },
});
