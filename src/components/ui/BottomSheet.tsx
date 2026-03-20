import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, PanResponder, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, shadow, useTheme } from '../../lib/theme';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  snapPoint?: number; // height as fraction of screen, e.g. 0.6
  title?: string;
}

export function BottomSheet({ visible, onClose, children, snapPoint = 0.55, title }: BottomSheetProps) {
  const theme   = useTheme();
  const insets  = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(600)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, damping: 20, stiffness: 200, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 600, duration: 280, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, translateY, backdropOpacity]);

  const panResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 8,
    onPanResponderMove: (_, g) => {
      if (g.dy > 0) translateY.setValue(g.dy);
    },
    onPanResponderRelease: (_, g) => {
      if (g.dy > 80 || g.vy > 0.5) {
        onClose();
      } else {
        Animated.spring(translateY, { toValue: 0, damping: 20, useNativeDriver: true }).start();
      }
    },
  })).current;

  if (!visible) return null;

  return (
    <Modal transparent animationType="none" visible={visible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)', opacity: backdropOpacity }]} />
      </TouchableWithoutFeedback>
      <Animated.View
        style={[
          {
            position: 'absolute', bottom: 0, left: 0, right: 0,
            backgroundColor: theme.colors.surface,
            borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
            paddingBottom: insets.bottom + 16,
            maxHeight: `${snapPoint * 100}%` as any,
          },
          shadow.lg,
          { transform: [{ translateY }] },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Handle */}
        <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: theme.colors.border }} />
        </View>
        {title && (
          <Text style={{ fontSize: 17, fontFamily: font.semibold, color: theme.colors.text, textAlign: 'center', paddingBottom: 12 }}>
            {title}
          </Text>
        )}
        {children}
      </Animated.View>
    </Modal>
  );
}
