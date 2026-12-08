import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { radius, space, usePalette } from "@/constants/theme";
import type { Post } from "@/data/types";
import { timeAgo } from "@/lib/time";

type Props = { post: Post; onToggleLike: (post: Post) => void };

export const PostCard = memo(function PostCard({ post, onToggleLike }: Props) {
  const c = usePalette();
  const initials = post.author
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <View style={[styles.card, { borderColor: c.border }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: c.surface }]}>
          <Text style={{ color: c.text, fontWeight: "700" }}>{initials}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.author, { color: c.text }]} numberOfLines={1}>
            {post.author}
          </Text>
          <Text style={{ color: c.muted, fontSize: 13 }} numberOfLines={1}>
            @{post.handle} · {timeAgo(post.createdAt)}
          </Text>
        </View>
      </View>
      <Text style={[styles.body, { color: c.text }]}>{post.body}</Text>
      {post.imageUrl ? (
        <Image
          source={post.imageUrl}
          style={[styles.image, { backgroundColor: c.surface }]}
          contentFit="cover"
          transition={200}
          accessibilityLabel={`Photo shared by ${post.author}`}
        />
      ) : null}
      <View style={styles.actions}>
        <Pressable
          onPress={() => onToggleLike(post)}
          accessibilityRole="button"
          accessibilityState={{ selected: post.likedByMe }}
          accessibilityLabel={`${post.likedByMe ? "Unlike" : "Like"} post by ${post.author}, ${post.likes} likes`}
          hitSlop={8}
          style={styles.action}
        >
          <Ionicons
            name={post.likedByMe ? "heart" : "heart-outline"}
            size={20}
            color={post.likedByMe ? c.live : c.muted}
          />
          <Text style={{ color: c.muted }}>{post.likes}</Text>
        </Pressable>
        <View
          style={styles.action}
          accessible
          accessibilityLabel={`${post.comments} comments`}
        >
          <Ionicons name="chatbubble-outline" size={19} color={c.muted} />
          <Text style={{ color: c.muted }}>{post.comments}</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    paddingVertical: space.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: space.md,
  },
  header: { flexDirection: "row", alignItems: "center", gap: space.md },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  author: { fontSize: 15, fontWeight: "600" },
  body: { fontSize: 15, lineHeight: 22 },
  image: { width: "100%", aspectRatio: 16 / 9, borderRadius: radius.md },
  actions: { flexDirection: "row", gap: space.xl },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    minHeight: 32,
  },
});
