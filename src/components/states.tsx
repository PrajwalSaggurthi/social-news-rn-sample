import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { radius, space, usePalette } from "@/constants/theme";

export function Loading({ label }: { label: string }) {
  const c = usePalette();
  return (
    <View
      style={styles.center}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator color={c.accent} />
      <Text style={[styles.note, { color: c.muted }]}>{label}</Text>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const c = usePalette();
  return (
    <View style={styles.center} accessibilityRole="alert">
      <Text style={[styles.title, { color: c.text }]}>{message}</Text>
      <Text style={[styles.note, { color: c.muted }]}>
        Check your connection and try again.
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Text style={{ color: c.accentText, fontWeight: "600" }}>
          Try again
        </Text>
      </Pressable>
    </View>
  );
}

export function Empty({ title, note }: { title: string; note: string }) {
  const c = usePalette();
  return (
    <View style={styles.center}>
      <Text style={[styles.title, { color: c.text }]}>{title}</Text>
      <Text style={[styles.note, { color: c.muted }]}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: space.xl,
    gap: space.sm,
    minHeight: 240,
  },
  title: { fontSize: 17, fontWeight: "600", textAlign: "center" },
  note: { fontSize: 14, textAlign: "center" },
  button: {
    marginTop: space.sm,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    minHeight: 44,
    justifyContent: "center",
  },
});
