import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { maxWidth, radius, space, usePalette } from "@/constants/theme";

// Public HLS test stream. In production this is the CDN playback URL produced by
// the ingest pipeline (RTMP or WebRTC in, FFmpeg/HLS packaging out).
const STREAM_URL =
  process.env.EXPO_PUBLIC_STREAM_URL ??
  "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

type Chat = { id: string; who: string; text: string };
const seedChat: Chat[] = [
  { id: "c1", who: "meera", text: "Audio and video in sync here 👍" },
  {
    id: "c2",
    who: "karthikm",
    text: "Which CDN are you using for the HLS segments?",
  },
];

export default function LiveScreen() {
  const c = usePalette();
  const player = useVideoPlayer(
    { uri: STREAM_URL, contentType: "hls" },
    (p) => {
      p.muted = true; // browsers only autoplay muted video
      p.loop = true;
      p.play();
    },
  );
  const { status, error } = useEvent(player, "statusChange", {
    status: player.status,
    error: undefined,
  });
  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });

  // Web attaches the <video> element after setup runs, so start playback once it is ready.
  const started = useRef(false);
  useEffect(() => {
    if (status === "readyToPlay" && !started.current) {
      started.current = true;
      player.play();
    }
  }, [status, player]);
  const [chat, setChat] = useState(seedChat);
  const [msg, setMsg] = useState("");

  const send = () => {
    const text = msg.trim();
    if (!text) return;
    setChat((list) => [...list, { id: `${Date.now()}`, who: "you", text }]);
    setMsg("");
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={styles.page}>
        <View style={styles.stage}>
          <VideoView
            player={player}
            style={styles.video}
            contentFit="contain"
            nativeControls
            allowsPictureInPicture
          />
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  status === "readyToPlay" && isPlaying ? c.live : c.muted,
              },
            ]}
          >
            <Text style={styles.badgeText}>
              {status === "readyToPlay" && isPlaying
                ? "LIVE"
                : status === "loading"
                  ? "CONNECTING"
                  : "PAUSED"}
            </Text>
          </View>
        </View>

        {status === "error" ? (
          <View
            style={[styles.errorBox, { borderColor: c.danger }]}
            accessibilityRole="alert"
          >
            <Text style={{ color: c.text, fontWeight: "600" }}>
              The stream could not be played.
            </Text>
            <Text style={{ color: c.muted }}>
              {error?.message ?? "Unknown player error."}
            </Text>
            <Pressable
              onPress={() =>
                player.replaceAsync({ uri: STREAM_URL, contentType: "hls" })
              }
              accessibilityRole="button"
              style={[
                styles.send,
                { backgroundColor: c.accent, alignSelf: "flex-start" },
              ]}
            >
              <Text style={{ color: c.accentText, fontWeight: "600" }}>
                Reconnect
              </Text>
            </Pressable>
          </View>
        ) : null}

        <Text
          style={[styles.heading, { color: c.text }]}
          accessibilityRole="header"
        >
          Live chat
        </Text>
        <FlatList
          data={chat}
          keyExtractor={(m) => m.id}
          style={styles.chat}
          renderItem={({ item }) => (
            <Text style={{ color: c.text, paddingVertical: space.xs }}>
              <Text style={{ fontWeight: "700" }}>@{item.who} </Text>
              {item.text}
            </Text>
          )}
        />
        <View style={[styles.inputRow, { backgroundColor: c.surface }]}>
          <TextInput
            value={msg}
            onChangeText={setMsg}
            onSubmitEditing={send}
            placeholder="Say something"
            placeholderTextColor={c.muted}
            accessibilityLabel="Chat message"
            returnKeyType="send"
            style={[styles.input, { color: c.text }]}
          />
          <Pressable
            onPress={send}
            disabled={!msg.trim()}
            accessibilityRole="button"
            style={[
              styles.send,
              { backgroundColor: c.accent, opacity: msg.trim() ? 1 : 0.4 },
            ]}
          >
            <Text style={{ color: c.accentText, fontWeight: "600" }}>Send</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: space.lg,
    gap: space.md,
    width: "100%",
    maxWidth,
    alignSelf: "center",
  },
  stage: {
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  video: { width: "100%", aspectRatio: 16 / 9 },
  badge: {
    position: "absolute",
    top: space.sm,
    left: space.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.xs,
  },
  heading: { fontSize: 17, fontWeight: "700" },
  chat: { flex: 1 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.pill,
    paddingLeft: space.lg,
    padding: space.xs,
    gap: space.sm,
  },
  input: { flex: 1, minHeight: 40, fontSize: 15 },
  send: {
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    minHeight: 36,
    justifyContent: "center",
  },
});
