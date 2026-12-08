import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Empty, ErrorState, Loading } from "@/components/states";
import { maxWidth, radius, space, usePalette } from "@/constants/theme";
import { getArticle } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { useAsync } from "@/lib/use-async";

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = usePalette();
  const { state, reload } = useAsync(() => getArticle(String(id)), [id]);

  if (state.status === "loading") return <Loading label="Loading article" />;
  if (state.status === "error")
    return <ErrorState message={state.error} onRetry={reload} />;
  const a = state.data;
  if (!a)
    return (
      <Empty
        title="Article not found"
        note="It may have been removed. Go back to the news list."
      />
    );

  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={styles.page}
    >
      <Stack.Screen options={{ title: a.category }} />
      <Text
        style={[styles.title, { color: c.text }]}
        accessibilityRole="header"
      >
        {a.title}
      </Text>
      <Text style={{ color: c.muted }}>
        {a.source} · {timeAgo(a.publishedAt)} · {a.readMinutes} min read
      </Text>
      <Image
        source={a.imageUrl}
        style={[styles.image, { backgroundColor: c.surface }]}
        contentFit="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={{ gap: space.lg }}>
        {a.body.split("\n\n").map((para, i) => (
          <Text key={i} style={[styles.body, { color: c.text }]}>
            {para}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: space.lg,
    gap: space.md,
    width: "100%",
    maxWidth,
    alignSelf: "center",
  },
  title: { fontSize: 26, fontWeight: "700", lineHeight: 32 },
  image: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    marginVertical: space.sm,
  },
  body: { fontSize: 17, lineHeight: 27 },
});
