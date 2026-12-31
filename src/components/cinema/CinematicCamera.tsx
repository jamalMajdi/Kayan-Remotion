import React, { useId } from "react";
import { noise2D } from "@remotion/noise";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AMBIENT_LIGHTING,
  CAMERA_PRESETS,
  COLOR_PHILOSOPHY,
  FILM_GRAIN,
  MOTION_EASING,
  MOTION_INTENSITY,
  scaleFramesFrom30,
  type CameraPresetName,
  type CinemaTheme,
  type MotionIntensity,
} from "../../brand/tokens";

export interface CinematicCameraProps {
  children: React.ReactNode;
  theme?: CinemaTheme;
  /** Camera motion preset ("static" | "subtle" | "cinema") */
  preset?: CameraPresetName;
  /** Enable controlled push-in / pull-out zoom */
  enableZoom?: boolean;
  /** Starting scale (reference default: 1.0) */
  zoomFrom?: number;
  /** Ending scale (reference default: 1.04) */
  zoomTo?: number;
  /** Enable subtle CSS perspective tilt */
  enablePerspective?: boolean;
  /** Override X rotation tilt in degrees */
  rotateXDeg?: number;
  /** Override Y rotation tilt in degrees */
  rotateYDeg?: number;
  /** CSS perspective distance in px */
  perspectivePx?: number;
  /** Subtle deterministic micro-drift using @remotion/noise */
  enableCameraDrift?: boolean;
  /** Organic ambient lighting spots driven by deterministic noise2D */
  enableAmbientLight?: boolean;
  /** Accent hex color for primary ambient orb (used sparingly per 85/15 rule) */
  ambientAccentHex?: string;
  /** Secondary ambient orb color */
  ambientSecondaryHex?: string;
  /** Ultra-subtle CPU-safe tiled SVG film grain overlay */
  enableFilmGrain?: boolean;
  /** Override grain opacity (0..0.1) */
  grainOpacity?: number;
  /** Deterministic noise seed */
  seed?: string;
  /** Motion intensity multiplier */
  intensity?: MotionIntensity;
  /** Background color of camera canvas (defaults to theme neutral canvas) */
  backgroundColor?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * KAYAN Cinema v2.0 — CinematicCamera
 * Provides controlled slow zoom (1.0 -> 1.04), subtle CSS perspective,
 * deterministic `@remotion/noise` ambient lighting, and CPU-safe tiled film grain.
 * Every visual layer can be independently toggled without full-frame heavy CSS filters.
 */
export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  children,
  theme = "dark",
  preset = "cinema",
  enableZoom = true,
  zoomFrom,
  zoomTo,
  enablePerspective = false,
  rotateXDeg,
  rotateYDeg,
  perspectivePx,
  enableCameraDrift = false,
  enableAmbientLight = true,
  ambientAccentHex = COLOR_PHILOSOPHY.accent.brand,
  ambientSecondaryHex = COLOR_PHILOSOPHY.accent.cta,
  enableFilmGrain = true,
  grainOpacity,
  seed = "kayan-cinema-cam",
  intensity = "balanced",
  backgroundColor,
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const grainFilterId = useId().replace(/:/g, "");

  const presetConfig = CAMERA_PRESETS[preset];
  const motion = MOTION_INTENSITY[intensity];
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const ambientCfg = AMBIENT_LIGHTING[theme];

  const t = frame / fps;
  const safeDuration = Math.max(1, durationInFrames - 1);
  const progress = interpolate(frame, [0, safeDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASING.linear,
  });

  // 1. Controlled zoom
  const startZoom = zoomFrom ?? presetConfig.zoomFrom;
  const endZoom = zoomTo ?? presetConfig.zoomTo;
  const scaleDelta = (endZoom - startZoom) * motion.scaleDelta;
  const zoom = enableZoom ? startZoom + scaleDelta * progress : 1;

  // 2. Optional subtle perspective tilt
  const targetRx = (rotateXDeg ?? presetConfig.rotateXDeg) * motion.tiltScale;
  const targetRy = (rotateYDeg ?? presetConfig.rotateYDeg) * motion.tiltScale;
  const perspPx = perspectivePx ?? presetConfig.perspectivePx;

  const currentRx = enablePerspective
    ? interpolate(progress, [0, 1], [targetRx * 0.5, -targetRx * 0.5])
    : 0;
  const currentRy = enablePerspective
    ? interpolate(progress, [0, 1], [targetRy * 0.5, -targetRy * 0.5])
    : 0;

  // 3. Optional deterministic micro-drift (smooth low-frequency noise2D)
  const driftX = enableCameraDrift
    ? noise2D(`${seed}-dx`, t * 0.22, 0.4) * 6 * motion.travelScale
    : 0;
  const driftY = enableCameraDrift
    ? noise2D(`${seed}-dy`, 0.7, t * 0.22) * 6 * motion.travelScale
    : 0;

  // 4. Organic deterministic ambient lighting via noise2D
  const nTime = t * AMBIENT_LIGHTING.noiseSpeed;
  const driftR = AMBIENT_LIGHTING.driftRadiusPx * motion.travelScale;
  const orb1X = noise2D(`${seed}-o1x`, nTime, 0.1) * driftR;
  const orb1Y = noise2D(`${seed}-o1y`, 0.3, nTime) * driftR;
  const orb2X = noise2D(`${seed}-o2x`, nTime, 1.7) * driftR;
  const orb2Y = noise2D(`${seed}-o2y`, 2.1, nTime) * driftR;
  const orbSize = Math.round(Math.min(width, height) * 0.72);

  // 5. Lightweight tiled film grain (deterministic per-frame background offset; zero filter on scene children)
  const grainCadence = scaleFramesFrom30(FILM_GRAIN.stepEveryFramesAt30, fps);
  const grainStep = Math.floor(frame / Math.max(1, grainCadence));
  const grainShiftX = Math.round(
    (noise2D(`${seed}-gx`, grainStep * 1.37, 0.11) * 0.5 + 0.5) *
      FILM_GRAIN.tileSizePx
  );
  const grainShiftY = Math.round(
    (noise2D(`${seed}-gy`, 0.29, grainStep * 1.37) * 0.5 + 0.5) *
      FILM_GRAIN.tileSizePx
  );
  const resolvedGrainOpacity =
    grainOpacity ??
    (theme === "dark" ? FILM_GRAIN.darkOpacity : FILM_GRAIN.lightOpacity);

  const transformParts: string[] = [];
  if (enablePerspective) {
    transformParts.push(`perspective(${perspPx}px)`);
    transformParts.push(`rotateX(${currentRx.toFixed(3)}deg)`);
    transformParts.push(`rotateY(${currentRy.toFixed(3)}deg)`);
  }
  if (enableCameraDrift) {
    transformParts.push(
      `translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0)`
    );
  }
  if (enableZoom && Math.abs(zoom - 1) > 0.0001) {
    transformParts.push(`scale(${zoom.toFixed(5)})`);
  }

  return (
    <AbsoluteFill
      className={className}
      style={{
        backgroundColor: backgroundColor ?? neutral.canvas,
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Organic Ambient Lighting Layer (behind scene content, radial gradients only) */}
      {enableAmbientLight && (
        <div
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: Math.round(-orbSize * 0.24 + orb1X),
              top: Math.round(-orbSize * 0.16 + orb1Y),
              width: orbSize,
              height: orbSize,
              borderRadius: "9999px",
              opacity: ambientCfg.primaryOpacity,
              background: `radial-gradient(circle, ${ambientAccentHex} 0%, transparent 70%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: Math.round(-orbSize * 0.24 + orb2X),
              bottom: Math.round(-orbSize * 0.14 + orb2Y),
              width: orbSize,
              height: orbSize,
              borderRadius: "9999px",
              opacity: ambientCfg.secondaryOpacity,
              background: `radial-gradient(circle, ${ambientSecondaryHex} 0%, transparent 70%)`,
            }}
          />
        </div>
      )}

      {/* Scene Viewport with Controlled Camera Transform */}
      <AbsoluteFill
        style={{
          transform: transformParts.length > 0 ? transformParts.join(" ") : undefined,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Ultra-Subtle Tiled SVG Film Grain (tiny tiled pattern, never filters scene content) */}
      {enableFilmGrain && resolvedGrainOpacity > 0 && (
        <svg
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: resolvedGrainOpacity,
            mixBlendMode: theme === "dark" ? "overlay" : "multiply",
          }}
        >
          <defs>
            <filter id={`fg-${grainFilterId}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency={FILM_GRAIN.baseFrequency}
                numOctaves={2}
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <pattern
              id={`fgp-${grainFilterId}`}
              width={FILM_GRAIN.tileSizePx}
              height={FILM_GRAIN.tileSizePx}
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(${grainShiftX}, ${grainShiftY})`}
            >
              <rect
                width={FILM_GRAIN.tileSizePx}
                height={FILM_GRAIN.tileSizePx}
                filter={`url(#fg-${grainFilterId})`}
              />
            </pattern>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill={`url(#fgp-${grainFilterId})`}
          />
        </svg>
      )}
    </AbsoluteFill>
  );
};
