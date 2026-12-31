import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_SPRINGS,
  MOTION_EASING,
  MOTION_INTENSITY,
  STUDIO_BORDERS,
  STUDIO_SHADOWS,
  STUDIO_SURFACES,
  resolveKineticPacing,
  secToFrames,
  type CinemaTheme,
  type MotionIntensity,
} from "../../brand/tokens";

export type StudioSurfaceAccent = "none" | "brand" | "cta" | "success" | "danger";

export interface StudioSurfaceProps {
  children: React.ReactNode;
  theme?: CinemaTheme;
  /** Restrained accent tint (default "none" to honor 85% neutral foundation) */
  accent?: StudioSurfaceAccent;
  /** Enable spring entrance animation */
  animateEntrance?: boolean;
  /** Entrance delay in frames (relative to Sequence) */
  delayFrames?: number;
  /** Entrance duration in frames (defaults to FPS-scaled kinetic fastEntrance) */
  durationFrames?: number;
  /** Slow specular sheen sweep after the card settles */
  sheen?: boolean;
  /** Sheen intensity (0..1) */
  sheenIntensity?: number;
  /** Frames after entrance settles before sheen begins */
  sheenDelayFrames?: number;
  /** Duration of sheen sweep in frames */
  sheenDurationFrames?: number;
  /** Surface fill opacity multiplier (0.5..1) */
  surfaceOpacity?: number;
  /** Border opacity multiplier (0.4..1.5) */
  borderOpacity?: number;
  /** Border radius in px */
  radius?: number;
  /** Inner padding CSS value */
  padding?: string | number;
  /** Optional shadow elevation level */
  elevation?: "sm" | "md" | "lg" | "card";
  /** Motion intensity preset */
  intensity?: MotionIntensity;
  dir?: "rtl" | "ltr";
  className?: string;
  style?: React.CSSProperties;
}

const ACCENT_BORDER_MAP: Record<
  CinemaTheme,
  Record<StudioSurfaceAccent, { border: string; topEdge?: string; glow?: string }>
> = {
  dark: {
    none: { border: STUDIO_SURFACES.dark.border },
    brand: {
      border: "rgba(157, 107, 255, 0.36)",
      topEdge:
        "linear-gradient(90deg, rgba(108,58,237,0.02) 0%, rgba(157,107,255,0.62) 50%, rgba(108,58,237,0.02) 100%)",
      glow: "0 0 36px rgba(108, 58, 237, 0.16)",
    },
    cta: {
      border: "rgba(255, 120, 56, 0.38)",
      topEdge:
        "linear-gradient(90deg, rgba(225,75,34,0.02) 0%, rgba(255,120,56,0.62) 50%, rgba(225,75,34,0.02) 100%)",
      glow: "0 0 36px rgba(225, 75, 34, 0.18)",
    },
    success: {
      border: "rgba(34, 197, 94, 0.38)",
      topEdge:
        "linear-gradient(90deg, rgba(34,197,94,0.02) 0%, rgba(134,239,172,0.58) 50%, rgba(34,197,94,0.02) 100%)",
      glow: "0 0 32px rgba(34, 197, 94, 0.15)",
    },
    danger: {
      border: "rgba(244, 63, 94, 0.44)",
      topEdge:
        "linear-gradient(90deg, rgba(244,63,94,0.02) 0%, rgba(253,164,175,0.60) 50%, rgba(244,63,94,0.02) 100%)",
      glow: "0 0 34px rgba(244, 63, 94, 0.18)",
    },
  },
  light: {
    none: { border: STUDIO_SURFACES.light.border },
    brand: {
      border: "rgba(108, 58, 237, 0.28)",
      topEdge:
        "linear-gradient(90deg, rgba(108,58,237,0.05) 0%, rgba(108,58,237,0.45) 50%, rgba(108,58,237,0.05) 100%)",
      glow: "0 12px 34px rgba(108, 58, 237, 0.10)",
    },
    cta: {
      border: "rgba(225, 75, 34, 0.30)",
      topEdge:
        "linear-gradient(90deg, rgba(225,75,34,0.05) 0%, rgba(225,75,34,0.45) 50%, rgba(225,75,34,0.05) 100%)",
      glow: "0 12px 34px rgba(225, 75, 34, 0.10)",
    },
    success: {
      border: "rgba(22, 163, 74, 0.30)",
      topEdge:
        "linear-gradient(90deg, rgba(34,197,94,0.05) 0%, rgba(34,197,94,0.45) 50%, rgba(34,197,94,0.05) 100%)",
      glow: "0 12px 32px rgba(34, 197, 94, 0.09)",
    },
    danger: {
      border: "rgba(225, 29, 72, 0.32)",
      topEdge:
        "linear-gradient(90deg, rgba(244,63,94,0.05) 0%, rgba(244,63,94,0.45) 50%, rgba(244,63,94,0.05) 100%)",
      glow: "0 12px 32px rgba(244, 63, 94, 0.10)",
    },
  },
};

/**
 * KAYAN Cinema v2.0 — StudioSurface
 * Minimalist glass surface inspired by Apple/Linear craftsmanship:
 * reflective gradient top edge, multi-layered shadows, high text contrast,
 * and a calm post-settle specular sheen.
 */
export const StudioSurface: React.FC<StudioSurfaceProps> = ({
  children,
  theme = "dark",
  accent = "none",
  animateEntrance = true,
  delayFrames = 0,
  durationFrames,
  sheen = true,
  sheenIntensity = STUDIO_SURFACES.sheenDefaults.defaultIntensity,
  sheenDelayFrames,
  sheenDurationFrames,
  surfaceOpacity = 1,
  borderOpacity = 1,
  radius = STUDIO_BORDERS.radius.lg,
  padding = "28px 32px",
  elevation = "card",
  intensity = "balanced",
  dir = "rtl",
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pacing = resolveKineticPacing(fps);
  const enterDur = durationFrames ?? pacing.fastEntrance;
  const motion = MOTION_INTENSITY[intensity];
  const surf = STUDIO_SURFACES[theme];
  const shadows = STUDIO_SHADOWS[theme];
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const accentSpec = ACCENT_BORDER_MAP[theme][accent];

  const localFrame = Math.max(0, frame - delayFrames);
  const enterSpring = animateEntrance
    ? spring({
        frame: localFrame,
        fps,
        config: KAYAN_SPRINGS.cinemaGentle,
        durationInFrames: Math.max(enterDur, pacing.fastEntrance),
      })
    : 1;

  const enterOpacity = animateEntrance
    ? interpolate(
        localFrame,
        [0, Math.max(3, Math.round(enterDur * 0.6))],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1;

  const translateY = animateEntrance
    ? (1 - enterSpring) * 20 * motion.travelScale
    : 0;
  const scale = animateEntrance
    ? 1 - 0.03 * motion.scaleDelta * (1 - enterSpring)
    : 1;

  // Post-settle slow specular sheen
  const resolvedSheenDelay =
    sheenDelayFrames ??
    secToFrames(STUDIO_SURFACES.sheenDefaults.settleDelaySec, fps);
  const resolvedSheenDur =
    sheenDurationFrames ??
    secToFrames(STUDIO_SURFACES.sheenDefaults.sweepDurationSec, fps);
  const sheenStart =
    (animateEntrance ? delayFrames + enterDur : delayFrames) + resolvedSheenDelay;

  const sheenProgress = interpolate(
    frame,
    [sheenStart, sheenStart + Math.max(1, resolvedSheenDur)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.cubicInOut,
    }
  );
  const sheenX = interpolate(sheenProgress, [0, 1], [-120, 220]);
  const showSheen =
    sheen && sheenIntensity > 0 && sheenProgress > 0.005 && sheenProgress < 0.995;

  const combinedShadow = accentSpec.glow
    ? `${shadows[elevation]}, ${accentSpec.glow}`
    : shadows[elevation];

  return (
    <div
      dir={dir}
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: radius,
        padding,
        color: neutral.ink,
        boxShadow: combinedShadow,
        opacity: enterOpacity,
        transform: animateEntrance
          ? `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
          : undefined,
        ...style,
      }}
    >
      {/* Balanced Glass Backdrop Layer (independent opacity so children stay 100% crisp) */}
      <div
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          background: surf.fill,
          opacity: Math.max(0.4, Math.min(1, surfaceOpacity)),
        }}
      />

      {/* Crisp Hairline Border Layer */}
      <div
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          border: `${STUDIO_BORDERS.width.standard}px solid ${accentSpec.border}`,
          opacity: Math.max(0.2, Math.min(1.5, borderOpacity)),
        }}
      />

      {/* Top Reflective Specular Edge */}
      <div
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          position: "absolute",
          top: 0,
          left: "6%",
          right: "6%",
          height: 1.5,
          background: accentSpec.topEdge ?? surf.topEdge,
        }}
      />

      {/* Content Slot */}
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>

      {/* Calm Post-Settle Specular Sheen */}
      {showSheen && (
        <div
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            zIndex: 2,
            width: "42%",
            background: surf.sheen,
            opacity: Math.max(0, Math.min(1, sheenIntensity)),
            transform: `translate3d(${sheenX.toFixed(1)}%, 0, 0) skewX(-20deg)`,
          }}
        />
      )}
    </div>
  );
};
