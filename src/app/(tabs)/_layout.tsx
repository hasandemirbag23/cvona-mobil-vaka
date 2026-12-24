import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';

import { colors } from '@/theme/colors';
import { fonts } from '@/theme/layout';

const getIconColor = (isFocused: boolean) => (isFocused ? colors.accent : colors.textMuted);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: { backgroundColor: colors.surface, borderTopWidth: 0 },
        tabBarLabelStyle: { fontFamily: fonts.medium },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'İlanlar',
          tabBarIcon: ({ focused, size }) => (
            <MaterialIcons
              name={focused ? 'work' : 'work-outline'}
              color={getIconColor(focused)}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoriler',
          tabBarIcon: ({ focused, size }) => (
            <MaterialIcons
              name={focused ? 'favorite' : 'favorite-border'}
              color={getIconColor(focused)}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
