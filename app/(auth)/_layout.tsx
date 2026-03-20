// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';
import { useTheme } from '../../src/lib/theme';

export default function AuthLayout() {
  const theme = useTheme();
  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: theme.colors.background },
      headerTintColor: theme.colors.primary,
      headerShadowVisible: false,
      headerBackTitle: '',
      animation: 'slide_from_right',
    }}>
      <Stack.Screen name="phone"  options={{ title: '', headerShown: false }} />
      <Stack.Screen name="verify" options={{ title: 'Verify number' }} />
    </Stack>
  );
}

// ─────────────────────────────────────────────────────────────
// app/(auth)/phone.tsx
// ─────────────────────────────────────────────────────────────
// @ts-ignore — separate file follows
export {};
