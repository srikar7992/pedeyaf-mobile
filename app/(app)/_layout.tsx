// app/(app)/_layout.tsx
import { Tabs } from 'expo-router';
import { Platform, Text, View } from 'react-native';
import { font, radius, useTheme } from '../../src/lib/theme';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
    </View>
  );
}

export default function AppLayout() {
  const theme = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor:  theme.colors.border,
          borderTopWidth:  0.5,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor:   theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontFamily: font.medium, marginTop: 2 },
      }}
    >
      <Tabs.Screen name="home"    options={{ title: 'Home',     tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} /> }} />
      <Tabs.Screen name="search"  options={{ title: 'Search',   tabBarIcon: ({ focused }) => <TabIcon emoji="🔍" focused={focused} /> }} />
      <Tabs.Screen name="scan"    options={{ title: 'Scan',     tabBarIcon: ({ focused }) => <TabIcon emoji="📷" focused={focused} /> }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: ({ focused }) => <TabIcon emoji="🕒" focused={focused} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile',  tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} /> }} />
      <Tabs.Screen name="viewer"  options={{ href: null }} />
      <Tabs.Screen name="folders" options={{ href: null }} />
    </Tabs>
  );
}
