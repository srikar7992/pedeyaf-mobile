// app/(auth)/verify.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated, Easing, KeyboardAvoidingView, Platform,
  Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, useTheme } from '../../src/lib/theme';

const OTP_LEN = 6;

export default function VerifyScreen() {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [otp, setOtp]         = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputRef  = useRef<TextInput>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Focus input on mount
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  const verify = useCallback(async (code: string) => {
    if (code.length !== OTP_LEN) return;
    setLoading(true);
    setError('');
    try {
      // await authApi.verifyOtp(phone, code)
      await new Promise((r) => setTimeout(r, 900)); // mock
      // Simulate 50% failure for demo
      if (code === '000000') {
        throw new Error('Invalid OTP');
      }
      router.replace('/(app)/home');
    } catch {
      setError('Incorrect code. Please try again.');
      setOtp('');
      shake();
    } finally {
      setLoading(false);
    }
  }, [phone, shake]);

  const handleChange = useCallback((val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, OTP_LEN);
    setOtp(digits);
    setError('');
    if (digits.length === OTP_LEN) verify(digits);
  }, [verify]);

  const handleResend = useCallback(async () => {
    // await authApi.requestOtp(phone)
    setCountdown(60);
    setOtp('');
    setError('');
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  // Mask phone: "+91 98765 43210" → "+91 ••••• 43210"
  const maskedPhone = phone
    ? phone.slice(0, phone.length > 6 ? phone.length - 5 : 4).replace(/\d(?=\d)/g, '•') +
      phone.slice(-5)
    : '';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.root, { backgroundColor: theme.colors.background, paddingBottom: insets.bottom + 24 }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Enter the code</Text>
          <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
            Sent to {maskedPhone}
          </Text>
        </View>

        {/* Hidden real input */}
        <TextInput
          ref={inputRef}
          value={otp}
          onChangeText={handleChange}
          keyboardType="number-pad"
          maxLength={OTP_LEN}
          style={styles.hiddenInput}
          caretHidden
        />

        {/* OTP boxes */}
        <Pressable onPress={() => inputRef.current?.focus()} style={{ alignItems: 'center' }}>
          <Animated.View style={[styles.boxRow, { transform: [{ translateX: shakeAnim }] }]}>
            {Array.from({ length: OTP_LEN }, (_, i) => {
              const filled  = i < otp.length;
              const active  = i === otp.length && !loading;
              const hasError = error.length > 0;
              return (
                <View key={i} style={[
                  styles.box,
                  {
                    borderColor: hasError
                      ? theme.colors.danger
                      : active
                        ? theme.colors.primary
                        : filled
                          ? theme.colors.borderFocus
                          : theme.colors.border,
                    backgroundColor: theme.colors.surface,
                    borderWidth: active ? 2 : 1.5,
                  },
                ]}>
                  {filled && (
                    <Text style={[styles.digit, { color: theme.colors.text }]}>
                      {loading ? '•' : otp[i]}
                    </Text>
                  )}
                  {active && !loading && (
                    <CursorBlink color={theme.colors.primary} />
                  )}
                </View>
              );
            })}
          </Animated.View>
        </Pressable>

        {/* Error */}
        {error ? (
          <Text style={[styles.error, { color: theme.colors.danger }]}>{error}</Text>
        ) : loading ? (
          <Text style={[styles.error, { color: theme.colors.textMuted }]}>Verifying…</Text>
        ) : null}

        {/* Resend */}
        <Pressable
          onPress={countdown === 0 ? handleResend : undefined}
          style={{ marginTop: 8, padding: 8, alignSelf: 'center' }}
          disabled={countdown > 0}
        >
          <Text style={{
            fontSize: 14, fontFamily: font.medium,
            color: countdown > 0 ? theme.colors.textMuted : theme.colors.primary,
          }}>
            {countdown > 0 ? `Resend code in ${countdown}s` : 'Resend OTP'}
          </Text>
        </Pressable>

        {/* Change number */}
        <Pressable onPress={() => router.back()} style={{ alignSelf: 'center', marginTop: 4, padding: 8 }}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 14, fontFamily: font.regular }}>
            Change number
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function CursorBlink({ color }: { color: string }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View style={{ width: 2, height: 24, backgroundColor: color, borderRadius: 1, opacity }} />;
}

const styles = StyleSheet.create({
  root:        { flex: 1, paddingHorizontal: 24, justifyContent: 'center', gap: 20 },
  header:      { alignItems: 'center', gap: 8 },
  title:       { fontSize: 26, fontFamily: font.bold },
  sub:         { fontSize: 15, fontFamily: font.regular },
  hiddenInput: { position: 'absolute', opacity: 0, height: 0, width: 0 },
  boxRow:      { flexDirection: 'row', gap: 12 },
  box:         {
    width: 48, height: 58,
    borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  digit:  { fontSize: 26, fontFamily: font.bold },
  error:  { textAlign: 'center', fontSize: 14, fontFamily: font.regular },
});
