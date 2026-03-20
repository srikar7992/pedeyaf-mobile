import React, { useCallback, useRef, useState } from 'react';
import { Animated, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, shadow, useTheme } from '../../lib/theme';

interface ToastRef {
  show: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ToastRef = React.createRef<ToastRef>();

export function Toast() {
  const theme    = useTheme();
  const insets   = useSafeAreaInsets();
  const [msg, setMsg]   = useState('');
  const [type, setType] = useState<'success' | 'error' | 'info'>('info');
  const [visible, setVisible] = useState(false);
  const translateY = useRef(new Animated.Value(-80)).current;

  const show = useCallback((m: string, t: 'success' | 'error' | 'info' = 'info') => {
    setMsg(m); setType(t); setVisible(true);
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 15 }).start();
    setTimeout(() => {
      Animated.timing(translateY, { toValue: -80, duration: 250, useNativeDriver: true }).start(
        () => setVisible(false)
      );
    }, 2500);
  }, [translateY]);

  // expose via ref
  React.useImperativeHandle(ToastRef, () => ({ show }), [show]);

  if (!visible) return null;
  const bg = type === 'success' ? theme.colors.success : type === 'error' ? theme.colors.danger : theme.colors.primary;

  return (
    <Animated.View style={[
      {
        position: 'absolute', top: insets.top + 12, left: 20, right: 20,
        backgroundColor: bg, borderRadius: radius.lg, padding: 14,
        zIndex: 9999, transform: [{ translateY }],
      },
      shadow.lg,
    ]}>
      <Text style={{ color: '#fff', fontFamily: font.medium, fontSize: 14 }}>{msg}</Text>
    </Animated.View>
  );
}
