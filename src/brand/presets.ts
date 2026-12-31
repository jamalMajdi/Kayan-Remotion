import {
  COLOR_PHILOSOPHY,
  KAYAN_COLORS,
  STUDIO_BORDERS,
  STUDIO_SHADOWS,
  STUDIO_SURFACES,
  VISUAL_MOODS,
  type CinemaTheme,
  type CreativeDirectionName,
  type MotionPresetName,
  type TransitionName,
  type VisualMood,
  type VisualMoodSpec,
} from "./tokens";

export type CreativeDensity = "airy" | "balanced" | "dense";
export type TypographyAccentStyle = "underline" | "pill" | "highlight" | "hairline";
export type AccentPlacement = "top-badge" | "right-rule" | "underline";

export interface CreativeDirectionPalette {
  canvas: string;
  canvasAlt: string;
  surface: string;
  surfaceElevated: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  accentPrimary: string;
  accentSecondary: string;
  border: string;
  hairline: string;
}

export interface CreativeDirectionSurface {
  fill: string;
  border: string;
  topEdge: string;
  shadow: string;
  radius: number;
  enableSheen: boolean;
  sheenIntensity: number;
}

export interface CreativeDirectionTypography {
  accentStyle: TypographyAccentStyle;
  headlineWeight: 800 | 900;
  bodyWeight: 600 | 700;
  lineHeightAr: number;
  letterSpacingEn: string;
}

export interface CreativeDirectionPreset {
  id: CreativeDirectionName;
  labelAr: string;
  labelEn: string;
  baseTheme: CinemaTheme;
  palette: CreativeDirectionPalette;
  backdrop: VisualMoodSpec;
  surface: CreativeDirectionSurface;
  typography: CreativeDirectionTypography;
  defaultMotionPreset: MotionPresetName;
  secondaryMotionPreset: MotionPresetName;
  preferredTransitions: readonly TransitionName[];
  density: CreativeDensity;
}

/**
 * KAYAN v3.0 — 6 Coherent Creative Directions (Phase P4)
 * Unified on top of `tokens.ts` with WCAG AA/AAA text contrast,
 * KAYAN 85/15 brand DNA, and distinct surface/lighting/motion languages.
 */
export const CREATIVE_DIRECTIONS: Record<
  CreativeDirectionName,
  CreativeDirectionPreset
> = {
  "cinematic-dark": {
    id: "cinematic-dark",
    labelAr: "سينمائي داكن",
    labelEn: "CINEMATIC DARK",
    baseTheme: "dark",
    palette: {
      canvas: "#080A10",
      canvasAlt: "#0E121D",
      surface: "rgba(18, 22, 33, 0.84)",
      surfaceElevated: "rgba(25, 31, 46, 0.92)",
      ink: "#F8FAFC",
      inkSecondary: "#CBD5E1",
      inkMuted: "#94A3B8",
      accentPrimary: KAYAN_COLORS.purple,
      accentSecondary: KAYAN_COLORS.orange,
      border: "rgba(255, 255, 255, 0.11)",
      hairline: "rgba(255, 255, 255, 0.08)",
    },
    backdrop: VISUAL_MOODS["cinematic-dark"],
    surface: {
      fill: STUDIO_SURFACES.dark.fill,
      border: "rgba(157, 107, 255, 0.24)",
      topEdge: STUDIO_SURFACES.dark.topEdge,
      shadow: STUDIO_SHADOWS.dark.card,
      radius: STUDIO_BORDERS.radius.lg,
      enableSheen: true,
      sheenIntensity: 0.72,
    },
    typography: {
      accentStyle: "underline",
      headlineWeight: 900,
      bodyWeight: 600,
      lineHeightAr: 1.24,
      letterSpacingEn: "0.08em",
    },
    defaultMotionPreset: "cinematic",
    secondaryMotionPreset: "kinetic-type",
    preferredTransitions: ["scalePush", "lightSweep", "panelSlide"],
    density: "balanced",
  },

  "editorial-minimal": {
    id: "editorial-minimal",
    labelAr: "تحريري نقي",
    labelEn: "EDITORIAL MINIMAL",
    baseTheme: "light",
    palette: {
      canvas: "#F5F4F0",
      canvasAlt: "#ECEAE3",
      surface: "rgba(255, 255, 255, 0.92)",
      surfaceElevated: "#FFFFFF",
      ink: "#111318",
      inkSecondary: "#333945",
      inkMuted: "#5E6573",
      accentPrimary: KAYAN_COLORS.purple,
      accentSecondary: KAYAN_COLORS.orange,
      border: "rgba(17, 19, 24, 0.14)",
      hairline: "rgba(17, 19, 24, 0.09)",
    },
    backdrop: {
      canvas: "#F5F4F0",
      spotlight:
        "radial-gradient(ellipse 78% 46% at 50% 16%, rgba(255,255,255,0.88) 0%, rgba(245,244,240,0.2) 60%, transparent 100%)",
      vignette:
        "radial-gradient(ellipse 90% 84% at 50% 50%, transparent 68%, rgba(17,19,24,0.045) 100%)",
      pattern: "none",
      patternOpacity: 0,
      ambientPrimaryOpacity: 0.03,
      ambientSecondaryOpacity: 0.02,
      showDiagonalAccents: false,
      showLightRibbons: false,
      grainOpacity: 0.016,
      showEditorialRules: true,
    },
    surface: {
      fill: "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(252,251,248,0.94) 100%)",
      border: "rgba(17, 19, 24, 0.14)",
      topEdge:
        "linear-gradient(90deg, transparent 0%, rgba(17,19,24,0.22) 50%, transparent 100%)",
      shadow: "0 10px 28px rgba(17, 19, 24, 0.055), 0 1px 3px rgba(17, 19, 24, 0.05)",
      radius: STUDIO_BORDERS.radius.md,
      enableSheen: false,
      sheenIntensity: 0,
    },
    typography: {
      accentStyle: "hairline",
      headlineWeight: 800,
      bodyWeight: 600,
      lineHeightAr: 1.32,
      letterSpacingEn: "0.14em",
    },
    defaultMotionPreset: "kinetic-type",
    secondaryMotionPreset: "cinematic",
    preferredTransitions: ["clipWipe", "panelSlide", "contrastFlip"],
    density: "airy",
  },

  "bold-advertising": {
    id: "bold-advertising",
    labelAr: "إعلاني جريء",
    labelEn: "BOLD ADVERTISING",
    baseTheme: "dark",
    palette: {
      canvas: "#07070D",
      canvasAlt: "#110E1E",
      surface: "rgba(22, 18, 36, 0.88)",
      surfaceElevated: "rgba(30, 24, 48, 0.94)",
      ink: "#FFFFFF",
      inkSecondary: "#E2E8F0",
      inkMuted: "#A5B4FC",
      accentPrimary: KAYAN_COLORS.orange,
      accentSecondary: KAYAN_COLORS.purpleHi,
      border: "rgba(255, 120, 56, 0.34)",
      hairline: "rgba(157, 107, 255, 0.20)",
    },
    backdrop: VISUAL_MOODS["bold-advertising"],
    surface: {
      fill: "linear-gradient(155deg, rgba(32, 24, 54, 0.90) 0%, rgba(12, 11, 20, 0.95) 100%)",
      border: "rgba(255, 120, 56, 0.38)",
      topEdge:
        "linear-gradient(90deg, rgba(108,58,237,0.15) 0%, rgba(255,120,56,0.85) 50%, rgba(108,58,237,0.15) 100%)",
      shadow:
        "0 28px 72px rgba(0, 0, 0, 0.68), 0 0 42px rgba(108, 58, 237, 0.22)",
      radius: STUDIO_BORDERS.radius.lg,
      enableSheen: true,
      sheenIntensity: 0.9,
    },
    typography: {
      accentStyle: "pill",
      headlineWeight: 900,
      bodyWeight: 700,
      lineHeightAr: 1.18,
      letterSpacingEn: "0.06em",
    },
    defaultMotionPreset: "elastic",
    secondaryMotionPreset: "dramatic",
    preferredTransitions: ["smartWhip", "lightSweep", "scalePush"],
    density: "balanced",
  },

  "futuristic-tech": {
    id: "futuristic-tech",
    labelAr: "تقني مستقبلي",
    labelEn: "FUTURISTIC TECH",
    baseTheme: "dark",
    palette: {
      canvas: "#060B14",
      canvasAlt: "#0A1424",
      surface: "rgba(11, 20, 35, 0.88)",
      surfaceElevated: "rgba(15, 27, 46, 0.94)",
      ink: "#F1F5F9",
      inkSecondary: "#CBD5E1",
      inkMuted: "#7DD3FC",
      accentPrimary: KAYAN_COLORS.info,
      accentSecondary: KAYAN_COLORS.purpleHi,
      border: "rgba(56, 189, 248, 0.28)",
      hairline: "rgba(56, 189, 248, 0.14)",
    },
    backdrop: VISUAL_MOODS["futuristic-tech"],
    surface: {
      fill: "linear-gradient(165deg, rgba(14, 25, 43, 0.90) 0%, rgba(7, 13, 24, 0.95) 100%)",
      border: "rgba(56, 189, 248, 0.30)",
      topEdge:
        "linear-gradient(90deg, rgba(56,189,248,0.05) 0%, rgba(56,189,248,0.75) 50%, rgba(108,58,237,0.08) 100%)",
      shadow:
        "0 20px 54px rgba(2, 6, 18, 0.65), 0 0 28px rgba(56, 189, 248, 0.12)",
      radius: STUDIO_BORDERS.radius.sm + 4,
      enableSheen: true,
      sheenIntensity: 0.55,
    },
    typography: {
      accentStyle: "highlight",
      headlineWeight: 900,
      bodyWeight: 600,
      lineHeightAr: 1.24,
      letterSpacingEn: "0.12em",
    },
    defaultMotionPreset: "technical",
    secondaryMotionPreset: "kinetic-type",
    preferredTransitions: ["panelSlide", "clipWipe", "scalePush"],
    density: "dense",
  },

  documentary: {
    id: "documentary",
    labelAr: "وثائقي هادئ",
    labelEn: "DOCUMENTARY",
    baseTheme: "dark",
    palette: {
      canvas: "#0F1115",
      canvasAlt: "#161920",
      surface: "rgba(24, 26, 31, 0.86)",
      surfaceElevated: "rgba(31, 34, 41, 0.92)",
      ink: "#F5F3EE",
      inkSecondary: "#D6D3CB",
      inkMuted: "#A8A29E",
      accentPrimary: "#D97757",
      accentSecondary: KAYAN_COLORS.purpleHi,
      border: "rgba(245, 243, 238, 0.12)",
      hairline: "rgba(245, 243, 238, 0.08)",
    },
    backdrop: VISUAL_MOODS.documentary,
    surface: {
      fill: "linear-gradient(170deg, rgba(28, 30, 36, 0.88) 0%, rgba(18, 20, 25, 0.94) 100%)",
      border: "rgba(245, 243, 238, 0.13)",
      topEdge:
        "linear-gradient(90deg, transparent 0%, rgba(226,206,175,0.34) 50%, transparent 100%)",
      shadow: "0 22px 58px rgba(0, 0, 0, 0.56)",
      radius: STUDIO_BORDERS.radius.md,
      enableSheen: false,
      sheenIntensity: 0,
    },
    typography: {
      accentStyle: "underline",
      headlineWeight: 800,
      bodyWeight: 600,
      lineHeightAr: 1.32,
      letterSpacingEn: "0.10em",
    },
    defaultMotionPreset: "organic",
    secondaryMotionPreset: "cinematic",
    preferredTransitions: ["contrastFlip", "scalePush", "lightSweep"],
    density: "airy",
  },

  "premium-light": {
    id: "premium-light",
    labelAr: "أبيض فاخر",
    labelEn: "PREMIUM LIGHT",
    baseTheme: "light",
    palette: {
      canvas: "#FAFAF9",
      canvasAlt: "#F1F5F9",
      surface: COLOR_PHILOSOPHY.neutral.light.surface,
      surfaceElevated: COLOR_PHILOSOPHY.neutral.light.surfaceElevated,
      ink: COLOR_PHILOSOPHY.neutral.light.ink,
      inkSecondary: COLOR_PHILOSOPHY.neutral.light.inkSecondary,
      inkMuted: COLOR_PHILOSOPHY.neutral.light.inkMuted,
      accentPrimary: KAYAN_COLORS.purple,
      accentSecondary: KAYAN_COLORS.orange,
      border: "rgba(15, 23, 42, 0.10)",
      hairline: COLOR_PHILOSOPHY.neutral.light.hairline,
    },
    backdrop: VISUAL_MOODS["premium-light"],
    surface: {
      fill: STUDIO_SURFACES.light.fill,
      border: STUDIO_SURFACES.light.border,
      topEdge: STUDIO_SURFACES.light.topEdge,
      shadow: STUDIO_SHADOWS.light.card,
      radius: STUDIO_BORDERS.radius.lg,
      enableSheen: true,
      sheenIntensity: 0.65,
    },
    typography: {
      accentStyle: "underline",
      headlineWeight: 900,
      bodyWeight: 600,
      lineHeightAr: 1.26,
      letterSpacingEn: "0.08em",
    },
    defaultMotionPreset: "cinematic",
    secondaryMotionPreset: "kinetic-type",
    preferredTransitions: ["contrastFlip", "clipWipe", "panelSlide"],
    density: "balanced",
  },
};

export const CREATIVE_DIRECTION_LIST: readonly CreativeDirectionName[] = [
  "cinematic-dark",
  "editorial-minimal",
  "bold-advertising",
  "futuristic-tech",
  "documentary",
  "premium-light",
] as const;

/**
 * Normalizes any v2.1 `VisualMood` or v3.0 `CreativeDirectionName` into one of
 * the 6 canonical Creative Direction IDs (100% backward compatible).
 */
export function normalizeCreativeDirection(
  input?: VisualMood | CreativeDirectionName
): CreativeDirectionName {
  if (!input) return "cinematic-dark";
  if (input === "tech-env") return "futuristic-tech";
  if (input === "ad-impact") return "bold-advertising";
  return input;
}

export function getCreativeDirection(
  input?: VisualMood | CreativeDirectionName
): CreativeDirectionPreset {
  return CREATIVE_DIRECTIONS[normalizeCreativeDirection(input)];
}

/* ============================================================================
 * Deterministic Seeded Variation System (Zero Math.random())
 * ========================================================================== */

function fnv1a32(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface ResolvedCreativeVariation {
  direction: CreativeDirectionName;
  seed: string;
  seedHash: number;
  preset: CreativeDirectionPreset;
  /** Deterministically angled spotlight gradient derived from seed */
  spotlight: string;
  /** Spotlight anchor percentage (X, Y) */
  spotlightOrigin: { xPct: number; yPct: number };
  /** Diagonal brand streak rotation angle in degrees */
  diagonalAngleDeg: number;
  /** Primary & secondary transitions chosen from the direction's preferred pool */
  primaryTransition: TransitionName;
  secondaryTransition: TransitionName;
  /** Deterministic accent color & placement variation */
  accentHex: string;
  secondaryAccentHex: string;
  accentPlacement: AccentPlacement;
  /** Deterministic noise2D seed string for CinematicCamera ambient lighting */
  ambientSeed: string;
}

const SPOTLIGHT_X_SLOTS = [36, 50, 64] as const;
const SPOTLIGHT_Y_SLOTS = [18, 26, 34] as const;
const DIAGONAL_ANGLES = [-34, -38, -42] as const;
const ACCENT_PLACEMENTS: readonly AccentPlacement[] = [
  "top-badge",
  "right-rule",
  "underline",
] as const;

/**
 * Produces a 100% deterministic creative variation for a given Creative Direction
 * and project/scene `seed` string. Two videos sharing the same direction receive
 * subtly varied lighting angles, transition pairings, and accent placement
 * without breaking visual coherence or Remotion determinism.
 */
export function resolveCreativeVariation(
  directionInput: CreativeDirectionName | VisualMood,
  seed: string = "default"
): ResolvedCreativeVariation {
  const direction = normalizeCreativeDirection(directionInput);
  const preset = CREATIVE_DIRECTIONS[direction];
  const seedHash = fnv1a32(`${direction}::${seed}`);

  const xPct = SPOTLIGHT_X_SLOTS[seedHash % SPOTLIGHT_X_SLOTS.length];
  const yPct = SPOTLIGHT_Y_SLOTS[(seedHash >>> 3) % SPOTLIGHT_Y_SLOTS.length];
  const diagonalAngleDeg =
    DIAGONAL_ANGLES[(seedHash >>> 6) % DIAGONAL_ANGLES.length];

  const pool = preset.preferredTransitions;
  const tIdx = (seedHash >>> 9) % pool.length;
  const primaryTransition = pool[tIdx];
  const secondaryTransition = pool[(tIdx + 1) % pool.length];

  const swapAccent = ((seedHash >>> 12) & 1) === 1;
  const accentHex =
    swapAccent && direction === "bold-advertising"
      ? preset.palette.accentSecondary
      : preset.palette.accentPrimary;
  const secondaryAccentHex =
    accentHex === preset.palette.accentPrimary
      ? preset.palette.accentSecondary
      : preset.palette.accentPrimary;

  const accentPlacement =
    ACCENT_PLACEMENTS[(seedHash >>> 14) % ACCENT_PLACEMENTS.length];

  // Re-anchor the preset's spotlight radial-gradient origin deterministically
  const spotlight = preset.backdrop.spotlight.replace(
    /at\s+\d+%\s+\d+%/,
    `at ${xPct}% ${yPct}%`
  );

  return {
    direction,
    seed,
    seedHash,
    preset,
    spotlight,
    spotlightOrigin: { xPct, yPct },
    diagonalAngleDeg,
    primaryTransition,
    secondaryTransition,
    accentHex,
    secondaryAccentHex,
    accentPlacement,
    ambientSeed: `kayan-${direction}-${seedHash.toString(36)}`,
  };
}
