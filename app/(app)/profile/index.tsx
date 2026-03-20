// app/(app)/profile/index.tsx
import React, { useState } from 'react';
import {
  Alert, Pressable, ScrollView, StyleSheet,
  Switch, Text, View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, palette, radius, shadow, useTheme } from '../../../src/lib/theme';
import { Badge, BottomSheet, Button, Card, Divider } from '../../../src/components/ui';

const MOCK_USER = {
  phone:        '+91 98765 43210',
  name:         'Arjun Sharma',
  plan:         'free' as 'free' | 'pro',
  storageUsed:  2.4 * 1024 * 1024,   // 2.4 MB
  storageLimit: 100 * 1024 * 1024,   // 100 MB
};

// ── Ring chart (pure View, no SVG) ───────────────────────────
function StorageRing({ used, limit }: { used: number; limit: number }) {
  const theme   = useTheme();
  const pct     = Math.min(1, used / limit);
  const degrees = Math.round(pct * 360);
  const SIZE    = 120;
  const THICK   = 10;

  const usedMB  = (used  / 1048576).toFixed(1);
  const limitMB = (limit / 1048576).toFixed(0);
  const color   = pct >= 0.9 ? theme.colors.danger : pct >= 0.7 ? theme.colors.warning : theme.colors.primary;

  // Simulate ring via two half-circles clipped with Views
  // (simple approach: show arc as coloured border + rotation)
  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {/* Track */}
      <View style={[styles.ring, { width: SIZE, height: SIZE, borderColor: theme.colors.surfaceAlt }]} />
      {/* Filled arc — left half */}
      <View style={[
        styles.ringHalf,
        { width: SIZE, height: SIZE, borderColor: color, transform: [{ rotate: `${Math.min(degrees, 180)}deg` }] },
      ]} />
      {/* Right half — shown only if > 50% */}
      {degrees > 180 && (
        <View style={[
          styles.ringHalf,
          {
            width: SIZE, height: SIZE, borderColor: color,
            transform: [{ rotate: '180deg' }],
            borderLeftColor: 'transparent', borderBottomColor: 'transparent',
          },
        ]} />
      )}
      {/* Center text */}
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ fontSize: 18, fontFamily: font.bold, color }}>
          {Math.round(pct * 100)}%
        </Text>
        <Text style={{ fontSize: 11, color: theme.colors.textSecondary, fontFamily: font.regular }}>used</Text>
      </View>
    </View>
  );
}

// ── Settings row ─────────────────────────────────────────────
function SettingsRow({
  icon, label, caption, onPress, rightEl,
}: { icon: string; label: string; caption?: string; onPress?: () => void; rightEl?: React.ReactNode }) {
  const theme = useTheme();
  const inner = (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={{ fontFamily: font.regular, color: theme.colors.text, fontSize: 15 }}>{label}</Text>
        {caption && <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{caption}</Text>}
      </View>
      {rightEl ?? (onPress && <Text style={{ color: theme.colors.textMuted, fontSize: 18 }}>›</Text>)}
    </View>
  );
  return onPress
    ? <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>{inner}</Pressable>
    : inner;
}

// ── Screen ───────────────────────────────────────────────────
export default function ProfileScreen() {
  const theme  = useTheme();
  const insets = useSafeAreaInsets();
  const [darkMode,   setDarkMode]   = useState(false);
  const [biometric,  setBiometric]  = useState(false);
  const [notifs,     setNotifs]     = useState(true);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const usedPct = Math.round((MOCK_USER.storageUsed / MOCK_USER.storageLimit) * 100);
  const initials = MOCK_USER.name.split(' ').map((n) => n[0]).join('').toUpperCase();

  const handleLogout = () =>
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => router.replace('/(auth)/phone') },
    ]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
    >
      {/* Header hero */}
      <View style={[styles.hero, { paddingTop: insets.top + 20, backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primaryLight }]}>
          <Text style={{ fontSize: 26, fontFamily: font.bold, color: theme.colors.primary }}>{initials}</Text>
        </View>
        <Text style={{ fontSize: 20, fontFamily: font.bold, color: theme.colors.text }}>{MOCK_USER.name}</Text>
        <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>{MOCK_USER.phone}</Text>
        <Badge
          label={MOCK_USER.plan === 'pro' ? 'PRO' : 'FREE'}
          color={MOCK_USER.plan === 'pro' ? 'primary' : 'gray'}
          style={{ marginTop: 4 }}
        />
      </View>

      <View style={{ padding: 16, gap: 16 }}>

        {/* Storage card */}
        <Card elevated>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <StorageRing used={MOCK_USER.storageUsed} limit={MOCK_USER.storageLimit} />
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={{ fontFamily: font.semibold, color: theme.colors.text, fontSize: 16 }}>Storage</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
                {(MOCK_USER.storageUsed / 1048576).toFixed(1)} MB of {(MOCK_USER.storageLimit / 1048576).toFixed(0)} MB used
              </Text>
              {/* Bar */}
              <View style={{ height: 6, backgroundColor: theme.colors.surfaceAlt, borderRadius: radius.full, overflow: 'hidden' }}>
                <View style={[{ height: '100%', borderRadius: radius.full }, { width: `${usedPct}%` as any, backgroundColor: usedPct >= 90 ? theme.colors.danger : usedPct >= 70 ? theme.colors.warning : theme.colors.primary }]} />
              </View>
              {MOCK_USER.plan === 'free' && (
                <Pressable onPress={() => setShowUpgrade(true)}>
                  <Text style={{ color: theme.colors.primary, fontFamily: font.semibold, fontSize: 13 }}>
                    Upgrade for 10 GB →
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </Card>

        {/* Pro CTA */}
        {MOCK_USER.plan === 'free' && (
          <Pressable onPress={() => setShowUpgrade(true)}>
            <View style={[styles.proBanner, { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary + '44' }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bold, color: theme.colors.primary, fontSize: 15 }}>Upgrade to Pro</Text>
                <Text style={{ fontFamily: font.regular, color: theme.colors.primaryText, fontSize: 13 }}>
                  Unlimited OCR, AI summaries, 10 GB storage
                </Text>
              </View>
              <Text style={{ fontSize: 22 }}>⚡</Text>
            </View>
          </Pressable>
        )}

        {/* Settings sections */}
        <Text style={{ fontFamily: font.semibold, color: theme.colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Preferences
        </Text>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <SettingsRow icon="🌙" label="Dark mode"   rightEl={<Switch value={darkMode}  onValueChange={setDarkMode}  trackColor={{ true: theme.colors.primary }} thumbColor="#fff" />} />
          <Divider />
          <SettingsRow icon="🔔" label="Notifications" rightEl={<Switch value={notifs}    onValueChange={setNotifs}    trackColor={{ true: theme.colors.primary }} thumbColor="#fff" />} />
          <Divider />
          <SettingsRow icon="🔐" label="Biometric lock" caption="Face ID / fingerprint" rightEl={<Switch value={biometric} onValueChange={setBiometric} trackColor={{ true: theme.colors.primary }} thumbColor="#fff" />} />
          <Divider />
          <SettingsRow icon="📖" label="PDF view mode" caption="Continuous scroll" onPress={() => Alert.alert('Coming soon')} />
        </Card>

        <Text style={{ fontFamily: font.semibold, color: theme.colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Security
        </Text>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <SettingsRow icon="📱" label="Active sessions" caption="2 devices" onPress={() => Alert.alert('Active sessions', 'iPhone 15 Pro · This device\niPad Air (last seen 3h ago)')} />
          <Divider />
          <SettingsRow icon="🔑" label="Change phone number" onPress={() => router.push('/(auth)/phone')} />
        </Card>

        <Text style={{ fontFamily: font.semibold, color: theme.colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          About
        </Text>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <SettingsRow icon="❓" label="Help Center"    onPress={() => Alert.alert('Opens browser')} />
          <Divider />
          <SettingsRow icon="⭐" label="Rate PeDeYaf"  onPress={() => Alert.alert('Thank you!')} />
          <Divider />
          <SettingsRow icon="↑"  label="Share app"     onPress={() => Alert.alert('Share sheet')} />
          <Divider />
          <SettingsRow icon="ℹ️" label="Version"       rightEl={<Text style={{ color: theme.colors.textMuted, fontSize: 13 }}>1.0.0</Text>} />
        </Card>

        <Button title="Sign out" variant="danger" onPress={handleLogout} fullWidth />

        {MOCK_USER.plan !== 'free' && (
          <Pressable onPress={() => Alert.alert('Contact support to cancel')}>
            <Text style={{ textAlign: 'center', color: theme.colors.textMuted, fontSize: 13 }}>Cancel subscription</Text>
          </Pressable>
        )}
      </View>

      {/* Upgrade bottom sheet */}
      <BottomSheet visible={showUpgrade} onClose={() => setShowUpgrade(false)} title="Upgrade to Pro" snapPoint={0.65}>
        <ScrollView style={{ paddingHorizontal: 20 }}>
          {[
            ['10 GB storage', 'vs 100 MB free'],
            ['Unlimited OCR',    '5/month free'],
            ['AI summaries',     '0 free'],
            ['Unlimited scanning','10/month free'],
            ['20 share links',   '3 free'],
            ['Version history',  'Not available'],
          ].map(([feat, limit]) => (
            <View key={feat} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border }}>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Text style={{ color: theme.colors.success }}>✓</Text>
                <Text style={{ fontFamily: font.regular, color: theme.colors.text }}>{feat}</Text>
              </View>
              <Text style={{ color: theme.colors.textMuted, fontSize: 13 }}>{limit}</Text>
            </View>
          ))}
          <View style={{ paddingVertical: 20, gap: 10 }}>
            <Button title="$4.99 / month" onPress={() => { setShowUpgrade(false); Alert.alert('In-app purchase', 'IAP flow coming soon.'); }} fullWidth size="lg" />
            <Button title="$39.99 / year  (save 33%)" variant="outline" onPress={() => { setShowUpgrade(false); Alert.alert('In-app purchase'); }} fullWidth />
            <Text style={{ textAlign: 'center', fontSize: 11, color: theme.colors.textMuted }}>Cancel anytime · Billed via App Store</Text>
          </View>
        </ScrollView>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero:    { alignItems: 'center', gap: 6, paddingBottom: 24, borderBottomWidth: StyleSheet.hairlineWidth },
  avatar:  { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  proBanner: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: radius.xl, borderWidth: 1, gap: 12 },
  row:     { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  rowIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  ring:    { position: 'absolute', borderRadius: 9999, borderWidth: 10 },
  ringHalf:{ position: 'absolute', borderRadius: 9999, borderWidth: 10, borderRightColor: 'transparent', borderBottomColor: 'transparent' },
});
