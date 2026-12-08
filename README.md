# Pulse: React Native sample (social feed, news, live video)

A sample app in React Native with Expo that shows how I'd structure a social and news app: one TypeScript codebase for Android, iOS and the web.

**Web demo:** https://prajwalsaggurthi.github.io/social-news-rn-sample/

| Feed | News | Live |
|---|---|---|
| ![Feed](docs/feed.jpg) | ![News](docs/news.jpg) | ![Live](docs/live.jpg) |

## What it shows

- **Feed:** compose a post (280-character limit), optimistic likes that roll back if the request fails, pull to refresh.
- **News:** category filter, lead story, article pages with their own route (`/news/[id]`).
- **Live:** HLS playback with `expo-video` (picture-in-picture, native controls), a status badge, a reconnect button on errors, and a chat panel.
- **Every screen handles loading, empty and error states.** Set `EXPO_PUBLIC_SIMULATE_ERROR=1` to see the error screens.
- **Accessibility:** labelled buttons that say which post they act on, tab roles on the filters, and alerts for errors.
- **Light and dark mode** follow the system setting.

## Backend

`src/lib/api.ts` reads from Supabase when `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set. Otherwise it uses the bundled sample data, so the app runs with no setup.

`supabase/schema.sql` has the tables (profiles, posts, likes, comments, articles) with Row Level Security on each one, a feed view with like and comment counts, and a `set_like` function.

The live screen plays any HLS URL (`EXPO_PUBLIC_STREAM_URL`). In production that URL comes from the streaming pipeline (RTMP or WebRTC ingest, FFmpeg packaging to HLS, CDN). The default is a public test stream.

## Run it

```sh
npm install
npx expo start          # press i for iOS, a for Android, w for web
npx tsc --noEmit        # typecheck
npx expo lint
```

Build store binaries with EAS: `npx eas-cli@latest build -p android` or `-p ios`.

## Stack

Expo SDK 58, React Native 0.88, React 19, Expo Router (typed routes), expo-video, expo-image, Supabase JS v2, TypeScript (strict).

## Notes

This is a portfolio sample, not a shipped product. Images are placeholder photos from picsum.photos and the articles are sample text.
