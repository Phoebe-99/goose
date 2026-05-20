import { Redirect, Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { useStore } from '../../store/useStore';
import { useCouple } from '../../hooks/useCouple';
import { useCards } from '../../hooks/useCards';
import { useRealtime } from '../../hooks/useRealtime';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Text } from '../../components/ui/Text';
import { useEffect } from 'react';

function TabIcon({ label, focused, symbol }: { label: string; focused: boolean; symbol: string }) {
  return (
    <View style={[styles.tab, focused && styles.tabFocused]}>
      <Text style={[styles.tabSymbol, focused && styles.tabSymbolFocused]}>{symbol}</Text>
      <Text variant="caption" color={focused ? Colors.gold : Colors.textMuted} style={styles.tabLabel}>
        {label}
      </Text>
    </View>
  );
}

export default function AppLayout() {
  const session = useStore((s) => s.session);
  const profile = useStore((s) => s.profile);
  const couple = useStore((s) => s.couple);
  const { fetchCouple } = useCouple();
  const { fetchCards } = useCards();

  // Bootstrap couple and cards data
  useEffect(() => {
    if (profile?.couple_id && !couple) {
      fetchCouple(profile.couple_id).then(() => {
        fetchCards();
      });
    } else if (couple) {
      fetchCards();
    }
  }, [profile?.couple_id, couple?.id]);

  // Subscribe to realtime updates
  useRealtime();

  if (!session || !profile) return <Redirect href="/(auth)/login" />;
  if (!profile.couple_id) return <Redirect href="/pair" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="Deck" symbol="◈" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="Issue" symbol="＋" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="archive"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="Archive" symbol="◎" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="Profile" symbol="◉" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    height: 72,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  tabFocused: {},
  tabSymbol: {
    fontSize: 20,
    color: Colors.textMuted,
  },
  tabSymbolFocused: {
    color: Colors.gold,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
