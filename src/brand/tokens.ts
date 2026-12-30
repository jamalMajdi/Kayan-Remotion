import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import type { SpringConfig } from "remotion";

// Automatically blocks render until fonts are 100% loaded
const cairoFont = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});

const jetbrainsFont = loadJetBrainsMono("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

export const KAYAN_FONTS = {
  display: cairoFont.fontFamily,
  mono: jetbrainsFont.fontFamily,
} as const;

export const KAYAN_COLORS = {
  purple: "#6C3AED",
  purpleHi: "#9D6BFF",
  orange: "#E14B22",
  orangeHi: "#FF7838",
  void: "#0A0B10",
  dark: "#0F1419",
  lightBg: "#F8FAFC",
  lightSurface: "#FFFFFF",
  lightInk: "#0F172A",
  lightMuted: "#475569",
  white: "#FFFFFF",
  muted: "#94A3B8",
  success: "#22C55E",
  successDark: "#16A34A",
  error: "#F43F5E",
  info: "#38BDF8",
  warning: "#F59E0B",
} as const;

export const KAYAN_CANVAS = {
  width: 1080,
  height: 1920,
  fps: 60,
  safeTop: 140,
  safeBottom: 340,
  safeX: 90,
  usableWidth: 900,
  usableHeight: 1440,
} as const;

export const KAYAN_SPRINGS: Record<string, Partial<SpringConfig>> = {
  snappy: { damping: 16, stiffness: 220, mass: 0.9 },
  bouncy: { damping: 13, stiffness: 210, mass: 0.85 },
  smooth: { damping: 20, stiffness: 150, mass: 1.0 },
  press: { damping: 14, stiffness: 320, mass: 0.6 },
};

export const KAYAN_AUDIO = {
  bgmFast: "audio/bgm/bgm-fast.mp3",
  bgmDark: "audio/bgm/bgm-dark.mp3",
  bgmCalm: "audio/bgm/bgm-calm.mp3",
  sfxClick: "audio/sfx/click.wav",
  sfxPop: "audio/sfx/pop.wav",
  sfxWhoosh: "audio/sfx/whoosh.wav",
  sfxHit: "audio/sfx/hit.wav",
  sfxSuccess: "audio/sfx/success.wav",
  sfxError: "audio/sfx/error.wav",
  sfxRiser: "audio/sfx/riser.wav",
} as const;

export const KAYAN_BRAND = {
  badge: "brand/kayan-logo-badge.jpg",
  lockup: "brand/kayan-lockup-dark.png",
  domain: "KAYAN.DEV",
  handle: "@KayanDevTeam",
} as const;
