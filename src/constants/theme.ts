import { useColorScheme } from "react-native";

const light = {
  bg: "#FFFFFF",
  surface: "#F2F4F7",
  border: "#E3E6EB",
  text: "#101318",
  muted: "#5B6370",
  accent: "#2F5BFF",
  accentText: "#FFFFFF",
  live: "#E5383B",
  danger: "#C62828",
};

const dark: typeof light = {
  bg: "#0E1014",
  surface: "#1A1D23",
  border: "#2A2E36",
  text: "#F3F4F6",
  muted: "#A3AAB5",
  accent: "#6C8BFF",
  accentText: "#0E1014",
  live: "#FF5A5F",
  danger: "#FF6B6B",
};

export type Palette = typeof light;

export function usePalette(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;
export const maxWidth = 680;
