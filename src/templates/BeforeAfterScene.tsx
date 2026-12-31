import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpDown,
  CheckCircle2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_COLORS,
  KAYAN_FONTS,
  MOTION_EASING,
  STUDIO_BORDERS,
  STUDIO_SHADOWS,
  resolveKineticPacing,
  type CreativeDirectionName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { getCreativeDirection, resolveCreativeVariation } from "../brand/presets";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";
import {
  AnimatedIcon,
  MaskedText,
  StudioSurface,
  useBeatMotion,
} from "../components/cinema";

export type BeforeAfterMode = "reveal-wipe" | "split-transform";
export type BeforeAfterWipeAxis = "vertical" | "horizontal";

export interface BeforeAfterState {
  /** Badge label e.g. "قبل" / "BEFORE" */
  label: string;
  tag?: string;
  metric?: string;
  headline: string;
  points: string[];
  icon?: LucideIcon;
}

export interface BeforeAfterProps {
  theme?: SceneTheme;
  /** Unified v3.0 Creative Direction */
  direction?: CreativeDirectionName;
  /** Deterministic variation seed */
  variationSeed?: string;
  mood?: VisualMood;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  /** Visual transformation style ("reveal-wipe" sliding divider | "split-transform" morph) */
  mode?: BeforeAfterMode;
  /** Wipe axis for `mode="reveal-wipe"` (default "vertical" so full-width Arabic RTL headlines never slice mid-word) */
  wipeAxis?: BeforeAfterWipeAxis;
  before: BeforeAfterState;
  after: BeforeAfterState;
  /** Highlighted difference pill (e.g. "+340% أسرع" or "-82% أخطاء") */
  deltaBadge?: string;
  /** Bottom result takeaway line */
  resultSummary?: string;
  /** Optional fixed reveal ratio (0..1) for deterministic preview/QA; animates automatically when omitted */
  revealRatio?: number;
  captionClearance?: boolean;
  topClearancePx?: number;
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

const StateCardFace: React.FC<{
  kind: "before" | "after";
  state: BeforeAfterState;
  theme: SceneTheme;
  accentHex: string;
}> = ({ kind, state, theme, accentHex }) => {
  const isLight = theme === "light";
  const isAfter = kind === "after";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const Icon = state.icon ?? (isAfter ? CheckCircle2 : AlertTriangle);

  const bg = isAfter
    ? isLight
      ? "linear-gradient(155deg, #FFFFFF 0%, #F0FDF4 100%)"
      : "linear-gradient(155deg, rgba(16, 30, 28, 0.96) 0%, rgba(11, 16, 26, 0.98) 100%)"
    : isLight
      ? "linear-gradient(155deg, #FFF5F5 0%, #F8FAFC 100%)"
      : "linear-gradient(155deg, rgba(36, 17, 24, 0.95) 0%, rgba(16, 14, 21, 0.98) 100%)";

  const toneColor = isAfter ? KAYAN_COLORS.success : KAYAN_COLORS.error;
  const badgeText = isAfter
    ? isLight
      ? KAYAN_COLORS.successDark
      : "#86EFAC"
    : isLight
      ? "#BE123C"
      : "#FDA4AF";

  return (
    <div
      dir="rtl"
      className="flex h-full w-full flex-col justify-between p-7"
      style={{
        background: bg,
        color: neutral.ink,
      }}
    >
      {/* Top Status Strip */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              background: `${toneColor}1E`,
              border: `1.5px solid ${toneColor}66`,
            }}
          >
            <Icon size={24} color={toneColor} />
          </span>
          <div className="flex flex-col text-right">
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 28,
                fontWeight: 900,
                color: badgeText,
              }}
            >
              {state.label}
            </span>
            {state.tag && (
              <span
                dir="ltr"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: neutral.inkMuted,
                  textAlign: "right",
                }}
              >
                {state.tag}
              </span>
            )}
          </div>
        </div>

        {state.metric && (
          <span
            dir="ltr"
            className="rounded-full px-4 py-1.5"
            style={{
              background: `${toneColor}1F`,
              border: `1.5px solid ${toneColor}77`,
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 26,
              fontWeight: 900,
              color: badgeText,
            }}
          >
            {state.metric}
          </span>
        )}
      </div>

      {/* Main Transformation Headline */}
      <div className="my-4 flex flex-col gap-3">
        <h3
          className="m-0 text-right"
          style={{
            fontFamily: KAYAN_FONTS.display,
            fontSize: 40,
            fontWeight: 900,
            lineHeight: 1.24,
            color: neutral.ink,
          }}
        >
          {state.headline}
        </h3>
        <div
          className="h-[3px] w-28 rounded-full"
          style={{
            background: isAfter
              ? `linear-gradient(90deg, ${KAYAN_COLORS.success}, ${accentHex})`
              : `linear-gradient(90deg, ${KAYAN_COLORS.error}, transparent)`,
          }}
        />
      </div>

      {/* Structured Diagnostic / Solution Rows */}
      <div className="flex flex-col gap-3">
        {state.points.slice(0, 3).map((pt, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{
              background: isLight
                ? "rgba(15, 23, 42, 0.04)"
                : "rgba(255, 255, 255, 0.045)",
              border: `1px solid ${toneColor}33`,
            }}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: toneColor }}
            />
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 25,
                fontWeight: 700,
                color: isAfter ? neutral.ink : neutral.inkSecondary,
              }}
            >
              {pt}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * KAYAN v3.0 — BeforeAfterScene (Transformation Reveal)
 * Distinct from `SplitCompareScene`: uses a live sliding `clip-path` divider handle
 * (`mode="reveal-wipe"`) or morphological transformation bridge (`mode="split-transform"`)
 * to physically transform chaos into KAYAN engineering clarity.
 */
export const BeforeAfterScene: React.FC<BeforeAfterProps> = ({
  theme,
  direction,
  variationSeed,
  mood,
  stepBadge,
  stepLabel,
  title,
  subtext,
  mode = "reveal-wipe",
  wipeAxis = "vertical",
  before,
  after,
  deltaBadge,
  resultSummary,
  revealRatio,
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const dirPreset = direction ? getCreativeDirection(direction) : null;
  const effectiveTheme: SceneTheme = theme ?? dirPreset?.baseTheme ?? "dark";
  const isLight = effectiveTheme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[effectiveTheme];
  const pacing = resolveKineticPacing(fps);
  const variation = direction
    ? resolveCreativeVariation(direction, variationSeed ?? "before-after")
    : null;
  const accentHex = variation?.accentHex ?? KAYAN_COLORS.purple;

  const headBeat = useBeatMotion({
    preset: dirPreset?.defaultMotionPreset ?? "cinematic",
    startFrame: 0,
    direction: "down",
    distance: 16,
  });

  // Animated divider sweeps across 0.14 -> 0.84 (or pinned via `revealRatio`)
  const sweepU =
    typeof revealRatio === "number"
      ? Math.max(0.05, Math.min(0.95, revealRatio))
      : interpolate(
          frame,
          [Math.round(durationInFrames * 0.16), Math.round(durationInFrames * 0.66)],
          [0.14, 0.84],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: MOTION_EASING.cubicInOut,
          }
        );

  const deltaStart = Math.round(durationInFrames * 0.56);
  const deltaBeat = useBeatMotion({
    preset: "elastic",
    startFrame: deltaStart,
    direction: "up",
    distance: 18,
  });

  const arrowPathD = "M 24 4 L 24 46 M 14 36 L 24 47 L 34 36";
  const arrowProgress = interpolate(
    frame,
    [Math.round(durationInFrames * 0.24), Math.round(durationInFrames * 0.5)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const evolvedArrow = evolvePath(arrowProgress, arrowPathD);

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  const splitPct = sweepU * 100;

  return (
    <SceneShell
      theme={effectiveTheme}
      direction={direction}
      variationSeed={variationSeed}
      mood={mood ?? direction ?? (isLight ? "premium-light" : "bold-advertising")}
      accentHex={accentHex}
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 14,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={headBeat.style}
        >
          <StepBadgePill
            stepBadge={stepBadge}
            stepLabel={stepLabel}
            theme={effectiveTheme}
          />
          <MaskedText
            as="h2"
            text={title}
            theme={effectiveTheme}
            fontSize={62}
            fontWeight={900}
            lineHeight={1.2}
            delayFrames={2}
            durationFrames={pacing.fastEntrance}
          />
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 30,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Transformation Stage */}
        <div className="my-3 flex w-full flex-1 flex-col items-center justify-center gap-4">
          {mode === "reveal-wipe" ? (
            <div
              className="relative w-full overflow-hidden"
              style={{
                height: 540,
                borderRadius: STUDIO_BORDERS.radius.xl,
                border: `1.5px solid ${neutral.divider}`,
                boxShadow: STUDIO_SHADOWS[effectiveTheme].lg,
              }}
            >
              {/* Base Layer: BEFORE (muted chaos) */}
              <div className="absolute inset-0">
                <StateCardFace
                  kind="before"
                  state={before}
                  theme={effectiveTheme}
                  accentHex={accentHex}
                />
              </div>

              {/* Revealed Layer: AFTER */}
              <div
                className="absolute inset-0"
                style={{
                  clipPath:
                    wipeAxis === "horizontal"
                      ? `inset(0% 0% 0% ${(100 - splitPct).toFixed(2)}%)`
                      : `inset(0% 0% ${(100 - splitPct).toFixed(2)}% 0%)`,
                }}
              >
                <StateCardFace
                  kind="after"
                  state={after}
                  theme={effectiveTheme}
                  accentHex={accentHex}
                />
              </div>

              {/* Live Divider Beam + Tactile Handle */}
              {wipeAxis === "horizontal" ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 z-20 flex items-center justify-center"
                  style={{
                    left: `${(100 - splitPct).toFixed(2)}%`,
                    width: 4,
                    marginLeft: -2,
                    background: `linear-gradient(180deg, ${KAYAN_COLORS.purpleHi} 0%, #FFFFFF 50%, ${KAYAN_COLORS.orangeHi} 100%)`,
                    boxShadow: "0 0 24px rgba(108, 58, 237, 0.72)",
                  }}
                >
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
                      border: "2.5px solid #FFFFFF",
                      boxShadow: "0 10px 28px rgba(0, 0, 0, 0.45)",
                    }}
                  >
                    <ArrowLeftRight size={24} color="#FFFFFF" strokeWidth={2.5} />
                  </div>
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-20 flex items-center justify-center"
                  style={{
                    top: `${splitPct.toFixed(2)}%`,
                    height: 4,
                    marginTop: -2,
                    background: `linear-gradient(90deg, ${KAYAN_COLORS.purpleHi} 0%, #FFFFFF 50%, ${KAYAN_COLORS.orangeHi} 100%)`,
                    boxShadow: "0 0 24px rgba(108, 58, 237, 0.72)",
                  }}
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
                      border: "2.5px solid #FFFFFF",
                      boxShadow: "0 10px 28px rgba(0, 0, 0, 0.45)",
                    }}
                  >
                    <ArrowUpDown size={22} color="#FFFFFF" strokeWidth={2.5} />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Split-Transform Mode: Before compresses while After expands cleanly */
            <div className="flex w-full flex-col items-center gap-2">
              <div
                className="w-full overflow-hidden"
                style={{
                  borderRadius: STUDIO_BORDERS.radius.lg,
                  border: `1.5px solid ${KAYAN_COLORS.error}55`,
                  opacity: interpolate(sweepU, [0.14, 0.84], [1, 0.76], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `scale(${interpolate(sweepU, [0.14, 0.84], [1, 0.96], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }).toFixed(4)})`,
                }}
              >
                <StateCardFace
                  kind="before"
                  state={{ ...before, points: before.points.slice(0, 2) }}
                  theme={effectiveTheme}
                  accentHex={accentHex}
                />
              </div>

              <svg
                width={48}
                height={52}
                viewBox="0 0 48 52"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d={arrowPathD}
                  stroke={KAYAN_COLORS.success}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={evolvedArrow.strokeDasharray}
                  strokeDashoffset={evolvedArrow.strokeDashoffset}
                />
              </svg>

              <div
                className="w-full overflow-hidden"
                style={{
                  borderRadius: STUDIO_BORDERS.radius.lg,
                  border: `1.5px solid ${KAYAN_COLORS.success}88`,
                  boxShadow: STUDIO_SHADOWS[effectiveTheme].card,
                }}
              >
                <StateCardFace
                  kind="after"
                  state={{ ...after, points: after.points.slice(0, 2) }}
                  theme={effectiveTheme}
                  accentHex={accentHex}
                />
              </div>
            </div>
          )}

          {/* Transformation Difference Highlight Pill */}
          {(deltaBadge || resultSummary) && (
            <div className="w-full" style={deltaBeat.style}>
              <StudioSurface
                theme={effectiveTheme}
                accent="success"
                animateEntrance={false}
                radius={20}
                padding="16px 24px"
                sheen
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <AnimatedIcon
                      icon={Sparkles}
                      tone="success"
                      theme={effectiveTheme}
                      size={24}
                      capsule
                      glow={false}
                      pulse={false}
                      sheen={false}
                      startFrame={deltaStart}
                    />
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 27,
                        fontWeight: 800,
                        color: neutral.ink,
                      }}
                    >
                      {resultSummary ?? "تحوّل فوري في الأداء والموثوقية"}
                    </span>
                  </div>
                  {deltaBadge && (
                    <span
                      dir="ltr"
                      className="shrink-0 rounded-full px-4 py-1.5"
                      style={{
                        background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 23,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      {deltaBadge}
                    </span>
                  )}
                </div>
              </StudioSurface>
            </div>
          )}
        </div>
      </div>
    </SceneShell>
  );
};
