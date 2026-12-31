import React from "react";
import { evolvePath } from "@remotion/paths";
import type { LucideIcon } from "lucide-react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ICON_DEFAULTS,
  ICON_SIZES,
  KAYAN_SPRINGS,
  MOTION_EASING,
  MOTION_INTENSITY,
  STUDIO_BORDERS,
  STUDIO_SHADOWS,
  STUDIO_SURFACES,
  TONE_PALETTES,
  resolveKineticPacing,
  secToFrames,
  type CinemaTheme,
  type CinemaTone,
  type IconSizeToken,
  type MotionIntensity,
} from "../../brand/tokens";

export interface AnimatedIconProps {
  /** Lucide SVG icon component (replaces text emojis cleanly) */
  icon?: LucideIcon;
  /** Single custom SVG path `d` string */
  path?: string;
  /** Multiple custom SVG path `d` strings (drawn sequentially when `drawPath` is true) */
  paths?: string[];
  /** ViewBox for custom SVG paths (default "0 0 24 24") */
  viewBox?: string;
  /** Semantic color tone following 85/15 philosophy */
  tone?: CinemaTone;
  /** Surface theme */
  theme?: CinemaTheme;
  /** Icon size token or pixel value */
  size?: IconSizeToken | number;
  /** SVG stroke width */
  strokeWidth?: number;
  /** Wrap icon in a minimal glass capsule with subtle event lighting */
  capsule?: boolean;
  /** Custom capsule border radius (defaults to proportional rounded square) */
  capsuleRadius?: number;
  /** Subtle ambient tone glow behind the icon/capsule */
  glow?: boolean;
  /** Enable deterministic SVG path drawing via @remotion/paths evolvePath (applies to `path`/`paths`) */
  drawPath?: boolean;
  /** Frame when entrance starts (relative to current Sequence) */
  startFrame?: number;
  /** Duration of entrance / path draw in frames (defaults to FPS-scaled kinetic fastEntrance) */
  durationFrames?: number;
  /** Subtle breathing pulse after settling */
  pulse?: boolean;
  /** Slow specular sheen across glass capsule after settling */
  sheen?: boolean;
  /** Motion intensity multiplier */
  intensity?: MotionIntensity;
  /** Optional custom stroke color override */
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * KAYAN Cinema v2.0 — AnimatedIcon
 * Unified SVG icon system replacing raw emojis across all compositions.
 * Supports Lucide icons, custom SVG paths with `@remotion/paths` (`evolvePath`),
 * restrained glass capsules, tight spring entrance, and gentle post-settle pulse/sheen.
 */
export const AnimatedIcon: React.FC<AnimatedIconProps> = ({
  icon: LucideComponent,
  path,
  paths,
  viewBox = "0 0 24 24",
  tone = "neutral",
  theme = "dark",
  size = "md",
  strokeWidth = ICON_DEFAULTS.strokeWidth,
  capsule = true,
  capsuleRadius,
  glow = true,
  drawPath = false,
  startFrame = 0,
  durationFrames,
  pulse = true,
  sheen = true,
  intensity = "balanced",
  color,
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pacing = resolveKineticPacing(fps);
  const effectiveDuration = durationFrames ?? pacing.fastEntrance;
  const motion = MOTION_INTENSITY[intensity];
  const palette = TONE_PALETTES[theme][tone];
  const surface = STUDIO_SURFACES[theme];
  const shadows = STUDIO_SHADOWS[theme];

  const iconPx = typeof size === "number" ? size : ICON_SIZES[size];
  const padPx = Math.round(iconPx * ICON_DEFAULTS.capsulePaddingRatio);
  const boxSize = capsule ? iconPx + padPx * 2 : iconPx;
  const resolvedRadius =
    capsuleRadius ??
    Math.min(STUDIO_BORDERS.radius.lg, Math.round(boxSize * 0.28));
  const strokeColor = color ?? palette.stroke;

  const localFrame = Math.max(0, frame - startFrame);

  // Tight spring entrance (no cartoonish overshoot)
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: Math.max(effectiveDuration, pacing.fastEntrance),
  });

  const opacity = interpolate(
    localFrame,
    [0, Math.max(3, Math.round(effectiveDuration * 0.55))],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Calm post-settle pulse
  const settleFrame = startFrame + effectiveDuration + Math.round(fps * 0.15);
  const postSettleSec = Math.max(0, (frame - settleFrame) / fps);
  const pulseBlend = interpolate(
    frame,
    [settleFrame, settleFrame + Math.round(fps * 0.35)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const pulseFactor = pulse
    ? 1 +
      Math.sin(postSettleSec * Math.PI * 2 * ICON_DEFAULTS.pulseFrequencyHz) *
        ICON_DEFAULTS.pulseAmplitude *
        motion.pulseScale *
        pulseBlend
    : 1;

  const enterScale = 1 - 0.18 * motion.scaleDelta * (1 - enterSpring);
  const enterY = (1 - enterSpring) * 14 * motion.travelScale;

  // Slow specular sheen across capsule after settle
  const sheenDelay = secToFrames(STUDIO_SURFACES.sheenDefaults.settleDelaySec, fps);
  const sheenDur = secToFrames(STUDIO_SURFACES.sheenDefaults.sweepDurationSec, fps);
  const sheenStart = startFrame + effectiveDuration + sheenDelay;
  const sheenProgress = interpolate(
    frame,
    [sheenStart, sheenStart + sheenDur],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.cubicInOut,
    }
  );
  const sheenX = interpolate(sheenProgress, [0, 1], [-150, 210]);
  const showSheen =
    capsule && sheen && sheenProgress > 0.01 && sheenProgress < 0.99;

  // Custom SVG paths (optional @remotion/paths evolvePath stroke reveal)
  const customPathList = paths ?? (path ? [path] : null);

  const renderSvgContent = () => {
    if (customPathList && customPathList.length > 0) {
      const drawDur = Math.max(effectiveDuration, pacing.fastEntrance);
      const stagger =
        customPathList.length > 1
          ? Math.max(2, Math.round(drawDur * 0.25))
          : 0;

      return (
        <svg
          width={iconPx}
          height={iconPx}
          viewBox={viewBox}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {customPathList.map((d, idx) => {
            if (!drawPath) {
              return <path key={idx} d={d} />;
            }
            const pathStart = idx * stagger;
            const p = interpolate(
              localFrame,
              [pathStart, pathStart + drawDur],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: MOTION_EASING.expoOut,
              }
            );
            const evolved = evolvePath(p, d);
            return (
              <path
                key={idx}
                d={d}
                strokeDasharray={evolved.strokeDasharray}
                strokeDashoffset={evolved.strokeDashoffset}
              />
            );
          })}
        </svg>
      );
    }

    if (LucideComponent) {
      return (
        <LucideComponent
          size={iconPx}
          color={strokeColor}
          strokeWidth={strokeWidth}
        />
      );
    }

    return null;
  };

  const containerStyle: React.CSSProperties = capsule
    ? {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: boxSize,
        height: boxSize,
        borderRadius: resolvedRadius,
        background: palette.capsuleBg,
        border: `${STUDIO_BORDERS.width.standard}px solid ${palette.capsuleBorder}`,
        boxShadow: glow
          ? `${shadows.sm}, 0 0 ${Math.round(iconPx * 0.65)}px ${palette.glow}, ${surface.innerHighlight}`
          : `${shadows.sm}, ${surface.innerHighlight}`,
        overflow: "hidden",
        opacity,
        transform: `translate3d(0, ${enterY.toFixed(2)}px, 0) scale(${(enterScale * pulseFactor).toFixed(4)})`,
        ...style,
      }
    : {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: iconPx,
        height: iconPx,
        opacity,
        filter: glow
          ? `drop-shadow(0 0 ${Math.round(iconPx * 0.28)}px ${palette.glow})`
          : undefined,
        transform: `translate3d(0, ${enterY.toFixed(2)}px, 0) scale(${(enterScale * pulseFactor).toFixed(4)})`,
        ...style,
      };

  return (
    <div className={className} style={containerStyle}>
      {/* Reflective top hairline edge inside glass capsule */}
      {capsule && (
        <span
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            top: 0,
            left: "12%",
            right: "12%",
            height: 1,
            background: surface.topEdge,
          }}
        />
      )}

      <span
        style={{
          position: "relative",
          zIndex: 1,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {renderSvgContent()}
      </span>

      {/* Post-settle slow specular sheen */}
      {showSheen && (
        <span
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            width: "55%",
            background: surface.sheen,
            opacity: STUDIO_SURFACES.sheenDefaults.defaultIntensity,
            transform: `translate3d(${sheenX.toFixed(1)}%, 0, 0) skewX(-18deg)`,
          }}
        />
      )}
    </div>
  );
};
