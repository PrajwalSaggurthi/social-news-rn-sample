import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ColorValue } from "react-native";

import { usePalette } from "@/constants/theme";

type IconName = keyof typeof Ionicons.glyphMap;
function icon(name: IconName) {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const c = usePalette();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Feed", tabBarIcon: icon("people-outline") }}
      />
      <Tabs.Screen
        name="news"
        options={{ title: "News", tabBarIcon: icon("newspaper-outline") }}
      />
      <Tabs.Screen
        name="live"
        options={{ title: "Live", tabBarIcon: icon("radio-outline") }}
      />
    </Tabs>
  );
}
