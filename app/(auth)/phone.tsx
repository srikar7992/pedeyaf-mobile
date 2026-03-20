// app/(auth)/phone.tsx
import React, { useCallback, useRef, useState } from 'react';
import {
  Animated, Easing, KeyboardAvoidingView, Platform,
  Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, radius, shadow, useTheme } from '../../src/lib/theme';
import { Button, Input, BottomSheet } from '../../src/components/ui';

const COUNTRIES = [
  { flag: '🇮🇳', name: 'India',          dial: '+91' },
  { flag: '🇺🇸', name: 'United States',  dial: '+1'  },
  { flag: '🇬🇧', name: 'United Kingdom', dial: '+44' },
  { flag: '🇦🇺', name: 'Australia',      dial: '+61' },
  { flag: '🇩🇪', name: 'Germany',        dial: '+49' },
  { flag: '🇨🇦', name: 'Canada',         dial: '+1'  },
  { flag: '🇸🇬', name: 'Singapore',      dial: '+65' },
  { flag: '🇦🇪', name: 'UAE',            dial: '+971'},
];

export default function PhoneScreen() {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const [phone,      setPhone]   = useState('');
  const [country,    setCountry] = useState(COUNTRIES[0]!);
  const [showPicker, setShowPicker] = useState(false);
  const [loading,    setLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const isValid = useCallback(() => {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 12;
  }, [phone]);

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 60, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  const handleSubmit = useCallback(async () => {
    if (!isValid()) { shake(); return; }
    setLoading(true);
    try {
      // await authApi.requestOtp(country.dial + phone)
      await new Promise((r) => setTimeout(r, 800)); // mock
      router.push({
        pathname: '/(auth)/verify',
        params: { phone: country.dial + phone },
      });
    } finally {
      setLoading(false);
    }
  }, [isValid, shake, country.dial, phone]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24, backgroundColor: theme.colors.background },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ height: 24 }} />

        <Text style={[styles.heading, { color: theme.colors.text }]}>Verify your phone number</Text>
        <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
          We'll send you a 6 digit code to verify your account.
        </Text>

        <View style={{ height: 48 }} />

        {/* Phone input with country picker */}
        <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Phone number</Text>
          <View style={[
            styles.phoneRow,
            { borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
          ]}>
            {/* Country picker trigger */}
            <Pressable
              onPress={() => setShowPicker(true)}
              style={[styles.countryBtn, { borderRightColor: theme.colors.border }]}
            >
              <Text style={styles.flag}>{country.flag}</Text>
              <Text style={[styles.dial, { color: theme.colors.text }]}>{country.dial}</Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 10 }}>▼</Text>
            </Pressable>

            {/* Number input */}
            <Input
              value={phone}
              onChangeText={setPhone}
              placeholder="98765 43210"
              keyboardType="phone-pad"
              autoFocus
              returnKeyType="send"
              onSubmitEditing={handleSubmit}
              style={{ flex: 1, borderWidth: 0, borderRadius: 0, backgroundColor: 'transparent' }}
            />
          </View>
        </Animated.View>

        <View style={{ height: 24 }} />

        <Button
          title="Send OTP"
          onPress={handleSubmit}
          loading={loading}
          disabled={!isValid()}
          fullWidth
          size="lg"
        />

        {/* Footer */}
        <Text style={[styles.footer, { color: theme.colors.textMuted }]}>
          By continuing you agree to our{' '}
          <Text style={{ color: theme.colors.primary }}>Terms</Text>
          {' '}&{' '}
          <Text style={{ color: theme.colors.primary }}>Privacy Policy</Text>
        </Text>
      </ScrollView>

      {/* Country Picker Sheet */}
      <BottomSheet
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        title="Select country"
        snapPoint={0.65}
      >
        <ScrollView style={{ paddingHorizontal: 20 }}>
          {COUNTRIES.map((c) => (
            <Pressable
              key={c.name + c.dial}
              onPress={() => { setCountry(c); setShowPicker(false); }}
              style={({ pressed }) => [
                styles.countryRow,
                { borderBottomColor: theme.colors.border, opacity: pressed ? 0.7 : 1 },
                c.dial === country.dial && c.name === country.name && {
                  backgroundColor: theme.colors.primaryLight,
                  borderRadius: radius.md,
                },
              ]}
            >
              <Text style={styles.flag}>{c.flag}</Text>
              <Text style={[styles.countryName, { color: theme.colors.text }]}>{c.name}</Text>
              <Text style={[styles.dial, { color: theme.colors.textSecondary }]}>{c.dial}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:   { flexGrow: 1, paddingHorizontal: 24 },
  logoRow:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBox:     { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoIcon:    { fontSize: 22 },
  logoText:    { fontSize: 26, fontFamily: font.bold },
  heading:     { fontSize: 28, fontFamily: font.bold, lineHeight: 36 },
  sub:         { fontSize: 16, fontFamily: font.regular, lineHeight: 24, marginTop: 8 },
  label:       { fontSize: 13, fontFamily: font.medium, marginBottom: 6 },
  phoneRow:    {
    flexDirection: 'row', alignItems: 'center', height: 52,
    borderRadius: radius.md, borderWidth: 1, overflow: 'hidden',
  },
  countryBtn:  {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, height: '100%',
    borderRightWidth: 1,
  },
  flag:        { fontSize: 20 },
  dial:        { fontSize: 15, fontFamily: font.medium },
  footer:      { marginTop: 32, fontSize: 12, textAlign: 'center', lineHeight: 18 },
  countryRow:  {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  countryName: { flex: 1, fontSize: 15, fontFamily: font.regular },
});
