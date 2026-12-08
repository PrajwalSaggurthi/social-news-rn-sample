import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { PostCard } from "@/components/post-card";
import { Empty, ErrorState, Loading } from "@/components/states";
import { maxWidth, radius, space, usePalette } from "@/constants/theme";
import type { Post } from "@/data/types";
import { getPosts, setLiked } from "@/lib/api";
import { useAsync } from "@/lib/use-async";

const MAX_POST = 280;

export default function FeedScreen() {
  const c = usePalette();
  const { state, setState, refreshing, reload, refresh } = useAsync(getPosts);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");

  const posts = state.data ?? [];

  const patch = useCallback(
    (id: string, fn: (p: Post) => Post) =>
      setState((s) =>
        s.data
          ? ({
              ...s,
              data: s.data.map((p) => (p.id === id ? fn(p) : p)),
            } as typeof s)
          : s,
      ),
    [setState],
  );

  // Optimistic like: update now, roll back and tell the user if the request fails.
  const onToggleLike = useCallback(
    async (post: Post) => {
      const liked = !post.likedByMe;
      const flip = (p: Post, on: boolean) => ({
        ...p,
        likedByMe: on,
        likes: p.likes + (on ? 1 : -1),
      });
      patch(post.id, (p) => flip(p, liked));
      try {
        await setLiked(post.id, liked);
      } catch {
        patch(post.id, (p) => flip(p, !liked));
        setNotice(
          `Couldn't ${liked ? "like" : "unlike"} that post. Try again.`,
        );
      }
    },
    [patch],
  );

  const publish = () => {
    const body = draft.trim();
    if (!body) return;
    const post: Post = {
      id: `local-${Date.now()}`,
      author: "You",
      handle: "you",
      body,
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
      likedByMe: false,
    };
    setState((s) => ({ status: "ready", data: [post, ...(s.data ?? [])] }));
    setDraft("");
    setNotice("Posted.");
  };

  if (state.status === "loading" && !state.data)
    return <Loading label="Loading your feed" />;
  if (state.status === "error" && !state.data)
    return <ErrorState message={state.error} onRetry={reload} />;

  return (
    <FlatList
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={styles.list}
      data={posts}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => (
        <PostCard post={item} onToggleLike={onToggleLike} />
      )}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
      }
      ListHeaderComponent={
        <View style={[styles.composer, { backgroundColor: c.surface }]}>
          <TextInput
            value={draft}
            onChangeText={(t) => setDraft(t.slice(0, MAX_POST))}
            placeholder="What's happening?"
            placeholderTextColor={c.muted}
            accessibilityLabel="Write a post"
            multiline
            style={[styles.input, { color: c.text }]}
          />
          <View style={styles.composerRow}>
            <Text
              style={{ color: c.muted, fontSize: 13 }}
              accessibilityLiveRegion="polite"
            >
              {notice || `${MAX_POST - draft.length} characters left`}
            </Text>
            <Pressable
              onPress={publish}
              disabled={!draft.trim()}
              accessibilityRole="button"
              accessibilityState={{ disabled: !draft.trim() }}
              style={({ pressed }) => [
                styles.postButton,
                {
                  backgroundColor: c.accent,
                  opacity: !draft.trim() ? 0.4 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: c.accentText, fontWeight: "600" }}>
                Post
              </Text>
            </Pressable>
          </View>
        </View>
      }
      ListEmptyComponent={
        <Empty title="No posts yet" note="Write the first one above." />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: space.lg, width: "100%", maxWidth, alignSelf: "center" },
  composer: {
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
    marginBottom: space.sm,
  },
  input: { minHeight: 60, fontSize: 15, textAlignVertical: "top" },
  composerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  postButton: {
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    minHeight: 36,
    justifyContent: "center",
  },
});
