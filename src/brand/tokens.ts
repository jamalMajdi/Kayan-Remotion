import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { Easing, type SpringConfig } from "remotion";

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

/* ============================================================================
 * 1. CORE BRAND PALETTE (Backwards-Compatible v1.0 Tokens)
 * ========================================================================== */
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

export type CinemaTheme = "dark" | "light";
export type CinemaTone = "brand" | "danger" | "success" | "neutral";
export type MotionIntensity = "subtle" | "balanced" | "energetic";
export type MotionPresetName =
  | "cinematic"
  | "kinetic-type"
  | "organic"
  | "technical"
  | "elastic"
  | "dramatic";
export type TransitionName =
  | "smartWhip"
  | "contrastFlip"
  | "clipWipe"
  | "scalePush"
  | "lightSweep"
  | "panelSlide";
export type CreativeDirectionName =
  | "cinematic-dark"
  | "editorial-minimal"
  | "bold-advertising"
  | "futuristic-tech"
  | "documentary"
  | "premium-light";
export type LegacyVisualMoodAlias = "tech-env" | "ad-impact";
export type VisualMood = CreativeDirectionName | LegacyVisualMoodAlias;
export type SafeZoneMode = "platform" | "symmetric";

/* ============================================================================
 * 2. COLOR PHILOSOPHY v2.0 — 85% Calm Neutrals / 15% Restrained Brand Accent
 * ========================================================================== */
export const COLOR_PHILOSOPHY = {
  neutralRatio: 0.85,
  accentRatio: 0.15,
  neutral: {
    dark: {
      canvas: "#0A0B10",
      canvasAlt: "#0D1017",
      surface: "rgba(18, 22, 31, 0.82)",
      surfaceElevated: "rgba(24, 30, 42, 0.90)",
      surfaceSubtle: "rgba(255, 255, 255, 0.04)",
      ink: "#F8FAFC",
      inkSecondary: "#CBD5E1",
      inkMuted: "#94A3B8",
      hairline: "rgba(255, 255, 255, 0.09)",
      divider: "rgba(148, 163, 184, 0.16)",
    },
    light: {
      canvas: "#F8FAFC",
      canvasAlt: "#F1F5F9",
      surface: "rgba(255, 255, 255, 0.86)",
      surfaceElevated: "rgba(255, 255, 255, 0.96)",
      surfaceSubtle: "rgba(15, 23, 42, 0.035)",
      ink: "#0F172A",
      inkSecondary: "#334155",
      inkMuted: "#64748B",
      hairline: "rgba(15, 23, 42, 0.09)",
      divider: "rgba(15, 23, 42, 0.12)",
    },
  },
  accent: {
    brand: "#6C3AED",
    brandHi: "#9D6BFF",
    brandSoftDark: "rgba(108, 58, 237, 0.16)",
    brandSoftLight: "rgba(108, 58, 237, 0.10)",
    cta: "#E14B22",
    ctaHi: "#FF7838",
    ctaSoftDark: "rgba(225, 75, 34, 0.18)",
    ctaSoftLight: "rgba(225, 75, 34, 0.10)",
    success: "#22C55E",
    successDark: "#15803D",
    danger: "#F43F5E",
    dangerDark: "#BE123C",
    info: "#38BDF8",
    warning: "#F59E0B",
  },
} as const;

export interface TonePalette {
  stroke: string;
  capsuleBg: string;
  capsuleBorder: string;
  glow: string;
  badgeText: string;
}

export const TONE_PALETTES: Record<CinemaTheme, Record<CinemaTone, TonePalette>> = {
  dark: {
    brand: {
      stroke: "#C4B5FD",
      capsuleBg: "rgba(108, 58, 237, 0.16)",
      capsuleBorder: "rgba(157, 107, 255, 0.42)",
      glow: "rgba(108, 58, 237, 0.42)",
      badgeText: "#EDE9FE",
    },
    danger: {
      stroke: "#FDA4AF",
      capsuleBg: "rgba(244, 63, 94, 0.16)",
      capsuleBorder: "rgba(244, 63, 94, 0.48)",
      glow: "rgba(244, 63, 94, 0.40)",
      badgeText: "#FFE4E6",
    },
    success: {
      stroke: "#86EFAC",
      capsuleBg: "rgba(34, 197, 94, 0.15)",
      capsuleBorder: "rgba(34, 197, 94, 0.45)",
      glow: "rgba(34, 197, 94, 0.36)",
      badgeText: "#DCFCE7",
    },
    neutral: {
      stroke: "#E2E8F0",
      capsuleBg: "rgba(255, 255, 255, 0.06)",
      capsuleBorder: "rgba(255, 255, 255, 0.14)",
      glow: "rgba(148, 163, 184, 0.22)",
      badgeText: "#F1F5F9",
    },
  },
  light: {
    brand: {
      stroke: "#6C3AED",
      capsuleBg: "rgba(108, 58, 237, 0.09)",
      capsuleBorder: "rgba(108, 58, 237, 0.30)",
      glow: "rgba(108, 58, 237, 0.20)",
      badgeText: "#5B21B6",
    },
    danger: {
      stroke: "#E11D48",
      capsuleBg: "rgba(244, 63, 94, 0.09)",
      capsuleBorder: "rgba(244, 63, 94, 0.32)",
      glow: "rgba(244, 63, 94, 0.20)",
      badgeText: "#BE123C",
    },
    success: {
      stroke: "#16A34A",
      capsuleBg: "rgba(34, 197, 94, 0.10)",
      capsuleBorder: "rgba(34, 197, 94, 0.32)",
      glow: "rgba(34, 197, 94, 0.18)",
      badgeText: "#15803D",
    },
    neutral: {
      stroke: "#334155",
      capsuleBg: "rgba(15, 23, 42, 0.05)",
      capsuleBorder: "rgba(15, 23, 42, 0.14)",
      glow: "rgba(15, 23, 42, 0.10)",
      badgeText: "#0F172A",
    },
  },
};

/* ============================================================================
 * 3. CANVAS & SAFE ZONES v2.0 (Platform UI / Caption Zone / Content Zone)
 * ========================================================================== */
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

export type SafeZonePlatform =
  | "reels"
  | "tiktok"
  | "shorts"
  | "landscape16x9"
  | "square1x1";

export type SafeCaptionPlacement = "top" | "bottom" | "none";

export interface SafeZoneRatios {
  /** Top platform HUD margin (percentage of height, 0..1) */
  topPct: number;
  /** Bottom platform HUD margin (percentage of height, 0..1) */
  bottomPct: number;
  /** Right platform HUD margin (percentage of width, 0..1 — e.g. Reels/TikTok buttons) */
  rightPct: number;
  /** Left margin (percentage of width, 0..1) */
  leftPct: number;
  /** Reference top caption Y offset ratio (220 / 1920 for 9:16) */
  topCaptionYRatio: number;
  /** Reference top caption clearance padding ratio (360 / 1920 for 9:16) */
  topCaptionClearanceRatio: number;
  /** Reference bottom caption bottom-offset ratio (400 / 1920 for 9:16) */
  bottomCaptionOffsetRatio: number;
  /** Reference caption band height ratio (120 / 1920 for 9:16) */
  captionBandHeightRatio: number;
}

/**
 * Platform-aware Safe Zone ratios.
 * Reference 1080x1920 vertical defaults:
 *   Top 12% | Bottom 22% | Right 15% | Left 5%
 *   Top Caption Clearance: 360px (18.75% of 1920px height)
 */
export const SAFE_ZONES: Record<SafeZonePlatform, SafeZoneRatios> = {
  reels: {
    topPct: 0.12,
    bottomPct: 0.22,
    rightPct: 0.15,
    leftPct: 0.05,
    topCaptionYRatio: 220 / 1920,
    topCaptionClearanceRatio: 360 / 1920,
    bottomCaptionOffsetRatio: 400 / 1920,
    captionBandHeightRatio: 120 / 1920,
  },
  tiktok: {
    topPct: 0.12,
    bottomPct: 0.24,
    rightPct: 0.16,
    leftPct: 0.05,
    topCaptionYRatio: 220 / 1920,
    topCaptionClearanceRatio: 360 / 1920,
    bottomCaptionOffsetRatio: 440 / 1920,
    captionBandHeightRatio: 120 / 1920,
  },
  shorts: {
    topPct: 0.12,
    bottomPct: 0.22,
    rightPct: 0.15,
    leftPct: 0.05,
    topCaptionYRatio: 220 / 1920,
    topCaptionClearanceRatio: 360 / 1920,
    bottomCaptionOffsetRatio: 410 / 1920,
    captionBandHeightRatio: 120 / 1920,
  },
  landscape16x9: {
    topPct: 0.08,
    bottomPct: 0.12,
    rightPct: 0.06,
    leftPct: 0.06,
    topCaptionYRatio: 0.09,
    topCaptionClearanceRatio: 0.20,
    bottomCaptionOffsetRatio: 0.14,
    captionBandHeightRatio: 0.09,
  },
  square1x1: {
    topPct: 0.09,
    bottomPct: 0.14,
    rightPct: 0.08,
    leftPct: 0.08,
    topCaptionYRatio: 0.10,
    topCaptionClearanceRatio: 0.22,
    bottomCaptionOffsetRatio: 0.16,
    captionBandHeightRatio: 0.10,
  },
};

export interface ComputedSafeZones {
  width: number;
  height: number;
  platform: SafeZonePlatform;
  ratios: SafeZoneRatios;
  /** Area occupied by native platform chrome (status bar, CTA, action rail) */
  platformUi: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  /** Dedicated caption region separated from platform chrome and scene content */
  captionZone: {
    placement: SafeCaptionPlacement;
    top: number;
    bottom: number;
    height: number;
    recommendedContentPaddingTop: number;
  };
  /** Guaranteed clear content rectangle free of both platform UI and captions */
  contentZone: {
    top: number;
    right: number;
    bottom: number;
    left: number;
    width: number;
    height: number;
  };
}

/**
 * Computes exact pixel boundaries for platform UI, caption band, and safe content area
 * for any canvas dimensions without assuming a hardcoded 1080x1920 resolution.
 */
export function computeSafeZones(options?: {
  width?: number;
  height?: number;
  platform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
  overrides?: Partial<SafeZoneRatios>;
}): ComputedSafeZones {
  const width = options?.width ?? KAYAN_CANVAS.width;
  const height = options?.height ?? KAYAN_CANVAS.height;
  const platform = options?.platform ?? "reels";
  const captionPosition = options?.captionPosition ?? "top";
  const ratios: SafeZoneRatios = {
    ...SAFE_ZONES[platform],
    ...(options?.overrides ?? {}),
  };

  const uiTop = Math.round(height * ratios.topPct);
  const uiBottom = Math.round(height * ratios.bottomPct);
  const uiRight = Math.round(width * ratios.rightPct);
  const uiLeft = Math.round(width * ratios.leftPct);

  const captionBandH = Math.round(height * ratios.captionBandHeightRatio);
  const topCaptionY = Math.round(height * ratios.topCaptionYRatio);
  const topCaptionClearance = Math.round(height * ratios.topCaptionClearanceRatio);
  const bottomCaptionOffset = Math.round(height * ratios.bottomCaptionOffsetRatio);

  let captionTop = 0;
  let captionBottom = 0;
  let contentTop = uiTop;
  let contentBottom = uiBottom;

  if (captionPosition === "top") {
    captionTop = topCaptionY;
    captionBottom = topCaptionY + captionBandH;
    contentTop = Math.max(uiTop, topCaptionClearance);
  } else if (captionPosition === "bottom") {
    captionBottom = height - bottomCaptionOffset;
    captionTop = Math.max(0, captionBottom - captionBandH);
    contentBottom = Math.max(uiBottom, bottomCaptionOffset + captionBandH + Math.round(height * 0.015));
  }

  return {
    width,
    height,
    platform,
    ratios,
    platformUi: {
      top: uiTop,
      right: uiRight,
      bottom: uiBottom,
      left: uiLeft,
    },
    captionZone: {
      placement: captionPosition,
      top: captionTop,
      bottom: captionBottom,
      height: captionPosition === "none" ? 0 : captionBandH,
      recommendedContentPaddingTop: topCaptionClearance,
    },
    contentZone: {
      top: contentTop,
      right: uiRight,
      bottom: contentBottom,
      left: uiLeft,
      width: Math.max(0, width - uiLeft - uiRight),
      height: Math.max(0, height - contentTop - contentBottom),
    },
  };
}

/* ============================================================================
 * 4. KINETIC PACING v2.0 (FPS-Agnostic Timing Helpers)
 * ========================================================================== */
export const KINETIC_PACING = {
  referenceFps: 30,
  fastEntrance: {
    minFramesAt30: 8,
    defaultFramesAt30: 9,
    maxFramesAt30: 11,
    defaultSec: 9 / 30,
  },
  readingHold: {
    minFramesAt30: 45,
    defaultFramesAt30: 48,
    minSec: 45 / 30,
  },
  breathingPause: {
    defaultFramesAt30: 15,
    defaultSec: 15 / 30,
  },
  transition: {
    minFramesAt30: 6,
    defaultFramesAt30: 7,
    maxFramesAt30: 8,
    defaultSec: 7 / 30,
  },
} as const;

/** Convert seconds to integer frames for any FPS (clamped to >= 1 when sec > 0). */
export function secToFrames(seconds: number, fps: number): number {
  if (seconds <= 0) return 0;
  return Math.max(1, Math.round(seconds * fps));
}

/** Scale a 30fps reference frame count cleanly to the active composition FPS. */
export function scaleFramesFrom30(framesAt30: number, fps: number): number {
  if (framesAt30 <= 0) return 0;
  return Math.max(1, Math.round((framesAt30 / KINETIC_PACING.referenceFps) * fps));
}

/** Resolve all standard kinetic pacing durations in frames for the active FPS. */
export function resolveKineticPacing(fps: number) {
  return {
    fastEntranceMin: scaleFramesFrom30(KINETIC_PACING.fastEntrance.minFramesAt30, fps),
    fastEntrance: scaleFramesFrom30(KINETIC_PACING.fastEntrance.defaultFramesAt30, fps),
    fastEntranceMax: scaleFramesFrom30(KINETIC_PACING.fastEntrance.maxFramesAt30, fps),
    readingHoldMin: scaleFramesFrom30(KINETIC_PACING.readingHold.minFramesAt30, fps),
    readingHold: scaleFramesFrom30(KINETIC_PACING.readingHold.defaultFramesAt30, fps),
    breathingPause: scaleFramesFrom30(KINETIC_PACING.breathingPause.defaultFramesAt30, fps),
    transitionMin: scaleFramesFrom30(KINETIC_PACING.transition.minFramesAt30, fps),
    transition: scaleFramesFrom30(KINETIC_PACING.transition.defaultFramesAt30, fps),
    transitionMax: scaleFramesFrom30(KINETIC_PACING.transition.maxFramesAt30, fps),
  } as const;
}

/* ============================================================================
 * 5. MOTION SPRINGS, EASING & INTENSITY
 * ========================================================================== */
export const KAYAN_SPRINGS: Record<string, Partial<SpringConfig>> = {
  snappy: { damping: 16, stiffness: 220, mass: 0.9 },
  bouncy: { damping: 13, stiffness: 210, mass: 0.85 },
  smooth: { damping: 20, stiffness: 150, mass: 1.0 },
  press: { damping: 14, stiffness: 320, mass: 0.6 },
  /** Tight, Apple/Linear-style entrance with zero cartoonish wobble */
  cinemaTight: { damping: 22, stiffness: 280, mass: 0.82 },
  /** Gentle settling spring for surfaces and frames */
  cinemaGentle: { damping: 24, stiffness: 165, mass: 1.0 },
};

export const MOTION_EASING = {
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  quintOut: Easing.bezier(0.22, 1, 0.36, 1),
  cubicInOut: Easing.bezier(0.65, 0, 0.35, 1),
  cinemaWhip: Easing.bezier(0.76, 0, 0.24, 1),
  linear: Easing.linear,
} as const;

export const MOTION_INTENSITY: Record<
  MotionIntensity,
  {
    travelScale: number;
    scaleDelta: number;
    tiltScale: number;
    pulseScale: number;
    blurScale: number;
  }
> = {
  subtle: {
    travelScale: 0.65,
    scaleDelta: 0.65,
    tiltScale: 0.6,
    pulseScale: 0.6,
    blurScale: 0.7,
  },
  balanced: {
    travelScale: 1.0,
    scaleDelta: 1.0,
    tiltScale: 1.0,
    pulseScale: 1.0,
    blurScale: 1.0,
  },
  energetic: {
    travelScale: 1.25,
    scaleDelta: 1.25,
    tiltScale: 1.3,
    pulseScale: 1.25,
    blurScale: 1.25,
  },
};

/* ============================================================================
 * 6. VISUAL CONSISTENCY TOKENS (Surfaces, Shadows, Borders, Lighting, Grain, Camera, Icons)
 * ========================================================================== */
export const STUDIO_SURFACES = {
  dark: {
    fill: "linear-gradient(165deg, rgba(26, 32, 46, 0.84) 0%, rgba(13, 17, 25, 0.92) 100%)",
    topEdge: "linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.02) 100%)",
    sheen: "linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.13) 50%, transparent 100%)",
    border: "rgba(255, 255, 255, 0.11)",
    innerHighlight: "inset 0 1px 0 rgba(255, 255, 255, 0.12)",
  },
  light: {
    fill: "linear-gradient(165deg, rgba(255, 255, 255, 0.94) 0%, rgba(248, 250, 252, 0.90) 100%)",
    topEdge: "linear-gradient(90deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,1) 50%, rgba(255,255,255,0.25) 100%)",
    sheen: "linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)",
    border: "rgba(15, 23, 42, 0.10)",
    innerHighlight: "inset 0 1px 0 rgba(255, 255, 255, 0.95)",
  },
  sheenDefaults: {
    settleDelaySec: 0.45,
    sweepDurationSec: 1.15,
    defaultIntensity: 0.75,
  },
} as const;

export const STUDIO_SHADOWS = {
  dark: {
    sm: "0 6px 18px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.50)",
    md: "0 14px 36px rgba(0, 0, 0, 0.48), 0 4px 12px rgba(0, 0, 0, 0.36)",
    lg: "0 26px 68px rgba(0, 0, 0, 0.62), 0 8px 22px rgba(0, 0, 0, 0.42)",
    card: "0 22px 54px rgba(0, 0, 0, 0.56), 0 4px 14px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.10)",
    device: "0 36px 90px rgba(0, 0, 0, 0.72), 0 10px 28px rgba(0, 0, 0, 0.48)",
  },
  light: {
    sm: "0 4px 14px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.05)",
    md: "0 12px 30px rgba(15, 23, 42, 0.08), 0 3px 10px rgba(15, 23, 42, 0.05)",
    lg: "0 24px 56px rgba(15, 23, 42, 0.12), 0 8px 20px rgba(15, 23, 42, 0.06)",
    card: "0 18px 44px rgba(15, 23, 42, 0.09), 0 3px 10px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
    device: "0 32px 76px rgba(15, 23, 42, 0.16), 0 8px 22px rgba(15, 23, 42, 0.08)",
  },
} as const;

export const STUDIO_BORDERS = {
  width: {
    hairline: 1,
    standard: 1.5,
    accent: 2,
  },
  radius: {
    sm: 14,
    md: 22,
    lg: 28,
    xl: 36,
    devicePhone: 48,
    deviceBrowser: 24,
    pill: 9999,
  },
} as const;

export const AMBIENT_LIGHTING = {
  noiseSpeed: 0.18,
  driftRadiusPx: 68,
  dark: {
    primaryOpacity: 0.22,
    secondaryOpacity: 0.14,
    orbBlurPx: 56,
  },
  light: {
    primaryOpacity: 0.09,
    secondaryOpacity: 0.07,
    orbBlurPx: 48,
  },
} as const;

export const FILM_GRAIN = {
  darkOpacity: 0.036,
  lightOpacity: 0.022,
  tileSizePx: 128,
  texturePath: "textures/film-grain-128.png",
  baseFrequency: 0.78,
  stepEveryFramesAt30: 2,
} as const;

export interface VisualMoodSpec {
  canvas: string;
  spotlight: string;
  vignette: string;
  pattern: "grid" | "dots" | "coordinates" | "none";
  patternOpacity: number;
  ambientPrimaryOpacity: number;
  ambientSecondaryOpacity: number;
  showDiagonalAccents: boolean;
  showLightRibbons: boolean;
  /** Optional grain opacity override for the mood */
  grainOpacity?: number;
  /** Optional subtle HUD corner telemetry brackets (futuristic-tech) */
  showTelemetryBrackets?: boolean;
  /** Optional crisp editorial masthead/footer hairline rules (editorial-minimal) */
  showEditorialRules?: boolean;
  /** Optional restrained documentary framing rules (documentary) */
  showCinemaRules?: boolean;
}

const FUTURISTIC_TECH_MOOD: VisualMoodSpec = {
  canvas: "#060B14",
  spotlight:
    "radial-gradient(ellipse 72% 48% at 50% 28%, rgba(56,189,248,0.15) 0%, rgba(108,58,237,0.09) 52%, transparent 100%)",
  vignette:
    "radial-gradient(ellipse 82% 76% at 50% 50%, transparent 50%, rgba(2,6,14,0.64) 100%)",
  pattern: "coordinates",
  patternOpacity: 0.058,
  ambientPrimaryOpacity: 0.16,
  ambientSecondaryOpacity: 0.10,
  showDiagonalAccents: false,
  showLightRibbons: false,
  grainOpacity: 0.026,
  showTelemetryBrackets: true,
};

const BOLD_ADVERTISING_MOOD: VisualMoodSpec = {
  canvas: "#07070D",
  spotlight:
    "radial-gradient(ellipse 70% 54% at 50% 34%, rgba(108,58,237,0.26) 0%, rgba(225,75,34,0.14) 48%, transparent 82%)",
  vignette:
    "radial-gradient(ellipse 78% 74% at 50% 50%, transparent 46%, rgba(0,0,0,0.66) 100%)",
  pattern: "grid",
  patternOpacity: 0.030,
  ambientPrimaryOpacity: 0.24,
  ambientSecondaryOpacity: 0.18,
  showDiagonalAccents: true,
  showLightRibbons: false,
  grainOpacity: 0.032,
};

/**
 * KAYAN v3.0 (v2.1-compatible) Reusable Visual Treatments (Mood Presets)
 * Covers all 6 Creative Directions plus legacy v2.1 aliases (`tech-env`, `ad-impact`).
 */
export const VISUAL_MOODS: Record<VisualMood, VisualMoodSpec> = {
  "cinematic-dark": {
    canvas: "#080A10",
    spotlight:
      "radial-gradient(ellipse 74% 52% at 50% 24%, rgba(108,58,237,0.17) 0%, rgba(15,23,42,0.06) 55%, transparent 100%)",
    vignette:
      "radial-gradient(ellipse 84% 78% at 50% 50%, transparent 54%, rgba(0,0,0,0.56) 100%)",
    pattern: "grid",
    patternOpacity: 0.032,
    ambientPrimaryOpacity: 0.18,
    ambientSecondaryOpacity: 0.12,
    showDiagonalAccents: true,
    showLightRibbons: false,
    grainOpacity: 0.036,
  },
  "premium-light": {
    canvas: "#FAFAF9",
    spotlight:
      "radial-gradient(ellipse 80% 50% at 50% 18%, rgba(255,255,255,0.96) 0%, rgba(241,245,249,0.38) 60%, transparent 100%)",
    vignette:
      "radial-gradient(ellipse 88% 82% at 50% 50%, transparent 62%, rgba(15,23,42,0.06) 100%)",
    pattern: "dots",
    patternOpacity: 0.52,
    ambientPrimaryOpacity: 0.08,
    ambientSecondaryOpacity: 0.06,
    showDiagonalAccents: false,
    showLightRibbons: true,
    grainOpacity: 0.020,
  },
  "editorial-minimal": {
    canvas: "#0A0C12",
    spotlight:
      "radial-gradient(ellipse 66% 48% at 50% 42%, rgba(108,58,237,0.13) 0%, rgba(225,75,34,0.05) 46%, transparent 100%)",
    vignette:
      "radial-gradient(ellipse 80% 76% at 50% 50%, transparent 52%, rgba(0,0,0,0.56) 100%)",
    pattern: "none",
    patternOpacity: 0,
    ambientPrimaryOpacity: 0.10,
    ambientSecondaryOpacity: 0.06,
    showDiagonalAccents: false,
    showLightRibbons: false,
    grainOpacity: 0.022,
    showEditorialRules: true,
  },
  "bold-advertising": BOLD_ADVERTISING_MOOD,
  "futuristic-tech": FUTURISTIC_TECH_MOOD,
  documentary: {
    canvas: "#0F1115",
    spotlight:
      "radial-gradient(ellipse 76% 46% at 50% 22%, rgba(226,206,175,0.11) 0%, rgba(108,58,237,0.05) 54%, transparent 100%)",
    vignette:
      "radial-gradient(ellipse 76% 72% at 50% 50%, transparent 44%, rgba(5,6,9,0.66) 100%)",
    pattern: "none",
    patternOpacity: 0,
    ambientPrimaryOpacity: 0.10,
    ambientSecondaryOpacity: 0.07,
    showDiagonalAccents: false,
    showLightRibbons: false,
    grainOpacity: 0.044,
    showCinemaRules: true,
  },
  // Backward-compatible v2.1 aliases
  "tech-env": FUTURISTIC_TECH_MOOD,
  "ad-impact": BOLD_ADVERTISING_MOOD,
};

export const CAMERA_PRESETS = {
  static: {
    zoomFrom: 1.0,
    zoomTo: 1.0,
    rotateXDeg: 0,
    rotateYDeg: 0,
    perspectivePx: 1400,
  },
  subtle: {
    zoomFrom: 1.0,
    zoomTo: 1.025,
    rotateXDeg: 1.2,
    rotateYDeg: -1.4,
    perspectivePx: 1500,
  },
  cinema: {
    zoomFrom: 1.0,
    zoomTo: 1.04,
    rotateXDeg: 1.8,
    rotateYDeg: -2.2,
    perspectivePx: 1400,
  },
} as const;

export type CameraPresetName = keyof typeof CAMERA_PRESETS;

export const ICON_SIZES = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 60,
  xl: 80,
} as const;

export type IconSizeToken = keyof typeof ICON_SIZES;

export const ICON_DEFAULTS = {
  strokeWidth: 2.1,
  capsulePaddingRatio: 0.42,
  pulseAmplitude: 0.035,
  pulseFrequencyHz: 0.55,
} as const;

/* ============================================================================
 * 7. AUDIO & BRAND ASSETS (Backwards-Compatible v1.0 Tokens)
 * ========================================================================== */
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
