import { Image } from "expo-image";
import { Link } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Empty, ErrorState, Loading } from "@/components/states";
import { maxWidth, radius, space, usePalette } from "@/constants/theme";
import type { Article } from "@/data/types";
import { getArticles } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { useAsync } from "@/lib/use-async";

const CATEGORIES = ["All", "Tech", "Business", "Sports", "World"] as const;
type Category = (typeof CATEGORIES)[number];

export default function NewsScreen() {
  const c = usePalette();
  const { state, refreshing, reload, refresh } = useAsync(getArticles);
  const [category, setCategory] = useState<Category>("All");

  const articles = useMemo(
    () =>
      (state.data ?? []).filter(
        (a) => category === "All" || a.category === category,
      ),
    [state.data, category],
  );

  if (state.status === "loading" && !state.data)
    return <Loading label="Loading headlines" />;
  if (state.status === "error" && !state.data)
    return <ErrorState message={state.error} onRetry={reload} />;

  return (
    <FlatList
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={styles.list}
      data={articles}
      keyExtractor={(a) => a.id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
      }
      ListHeaderComponent={
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          accessibilityRole="tablist"
        >
          {CATEGORIES.map((cat) => {
            const on = cat === category;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[
                  styles.chip,
                  { backgroundColor: on ? c.text : c.surface },
                ]}
              >
                <Text style={{ color: on ? c.bg : c.text, fontWeight: "600" }}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      }
      renderItem={({ item, index }) => (
        <ArticleRow article={item} lead={index === 0} />
      )}
      ListEmptyComponent={
        <Empty
          title={`No ${category} stories right now`}
          note="Pick another section or pull to refresh."
        />
      }
    />
  );
}

function ArticleRow({ article, lead }: { article: Article; lead: boolean }) {
  const c = usePalette();
  const meta = `${article.category} · ${timeAgo(article.publishedAt)} · ${article.readMinutes} min read`;
  return (
    <Link href={{ pathname: "/news/[id]", params: { id: article.id } }} asChild>
      <Pressable accessibilityRole="link">
        <View
          style={[lead ? styles.lead : styles.row, { borderColor: c.border }]}
        >
          <Image
            source={article.imageUrl}
            style={[
              lead ? styles.leadImage : styles.thumb,
              { backgroundColor: c.surface },
            ]}
            contentFit="cover"
            transition={200}
            accessibilityIgnoresInvertColors
          />
          <View style={{ flex: 1, minWidth: 0, gap: space.xs }}>
            <Text
              style={[
                lead ? styles.leadTitle : styles.title,
                { color: c.text },
              ]}
              numberOfLines={3}
            >
              {article.title}
            </Text>
            {lead ? (
              <Text style={{ color: c.muted, fontSize: 15 }}>
                {article.summary}
              </Text>
            ) : null}
            <Text style={{ color: c.muted, fontSize: 13 }}>{meta}</Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  list: { padding: space.lg, width: "100%", maxWidth, alignSelf: "center" },
  chips: { gap: space.sm, paddingBottom: space.md },
  chip: {
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    minHeight: 36,
    justifyContent: "center",
  },
  lead: {
    gap: space.md,
    paddingBottom: space.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leadImage: { width: "100%", aspectRatio: 16 / 9, borderRadius: radius.md },
  leadTitle: { fontSize: 22, fontWeight: "700", lineHeight: 28 },
  row: {
    flexDirection: "row",
    gap: space.md,
    paddingVertical: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  thumb: { width: 96, height: 72, borderRadius: radius.sm },
  title: { fontSize: 16, fontWeight: "600", lineHeight: 21 },
});
