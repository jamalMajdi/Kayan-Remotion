import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_CANVAS,
  KAYAN_COLORS,
  computeSafeZones,
  type CameraPresetName,
  type CreativeDirectionName,
  type SafeCaptionPlacement,
  type SafeZoneMode,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import {
  getCreativeDirection,
  resolveCreativeVariation,
} from "../brand/presets";
import { CinematicCamera, SafeZoneOverlay } from "./cinema";

export interface LightContrastFrameProps {
  children: React.ReactNode;
  /** Optional accent color for subtle ambient glow (85/15 philosophy) */
  accentHex?: string;
  /** Unified v3.0 Creative Direction (e.g. "premium-light" | "editorial-minimal") */
  direction?: CreativeDirectionName;
  /** Deterministic variation seed (varies spotlight angle and ambient orbs cleanly) */
  variationSeed?: string;
  /** Visual mood treatment (defaults to "premium-light") */
  mood?: VisualMood;
  /** Camera zoom/tilt preset (defaults to "subtle" so light surfaces stay calm) */
  cameraPreset?: CameraPresetName;
  /** Disable CinematicCamera wrapper when already nested inside an outer camera */
  disableCamera?: boolean;
  /** Toggle slow camera zoom */
  enableCameraZoom?: boolean;
  /** Toggle organic noise2D ambient lighting */
  enableAmbientLight?: boolean;
  /** Toggle ultra-subtle film grain */
  enableFilmGrain?: boolean;
  /** Safe-zone horizontal alignment ("platform" respects Reels right 15% rail; "symmetric" uses legacy 90px margins) */
  safeZoneMode?: SafeZoneMode;
  /** Optional QA SafeZone overlay (strictly false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * KAYAN Cinema v3.0 (v2.1-compatible) — LightContrastFrame
 * Refined porcelain (`#FAFAF9`) and editorial alabaster (`#F5F4F0`) light canvas
 * with soft diffused key-light spotlight, subtle vignette depth, pre-baked CPU-safe
 * film grain, deterministic variation support, and true platform safe-zone alignment.
 */
export const LightContrastFrame: React.FC<LightContrastFrameProps> = ({
  children,
  accentHex,
  direction,
  variationSeed,
  mood = "premium-light",
  cameraPreset = "subtle",
  disableCamera = false,
  enableCameraZoom = true,
  enableAmbientLight = true,
  enableFilmGrain = true,
  safeZoneMode = "platform",
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition = "top",
}) => {
  const { width, height } = useVideoConfig();
  const resolvedDirection: CreativeDirectionName =
    direction === "editorial-minimal" || mood === "editorial-minimal"
      ? "editorial-minimal"
      : "premium-light";
  const preset = getCreativeDirection(resolvedDirection);
  const variation = variationSeed
    ? resolveCreativeVariation(resolvedDirection, variationSeed)
    : null;
  const moodSpec = preset.backdrop;
  const canvasHex = preset.palette.canvas;
  const inkHex = preset.palette.ink;
  const spotlightGradient = variation ? variation.spotlight : moodSpec.spotlight;
  const resolvedAccent =
    accentHex ?? variation?.accentHex ?? COLOR_PHILOSOPHY.accent.brand;
  const resolvedSecondaryAccent =
    variation?.secondaryAccentHex ?? COLOR_PHILOSOPHY.accent.cta;
  const cameraSeed = variation?.ambientSeed ?? `kayan-light-${resolvedDirection}`;

  const isPortraitRef =
    width === KAYAN_CANVAS.width && height === KAYAN_CANVAS.height;
  const zones = computeSafeZones({
    width,
    height,
    platform: safeZonePlatform,
    captionPosition: "none",
  });

  const safeTop = isPortraitRef ? KAYAN_CANVAS.safeTop : Math.round(height * 0.08);
  const safeBottom =
    safeZoneMode === "platform" && isPortraitRef
      ? zones.platformUi.bottom
      : isPortraitRef
        ? KAYAN_CANVAS.safeBottom
        : Math.round(height * 0.12);
  const safeLeft =
    safeZoneMode === "platform" && isPortraitRef
      ? zones.platformUi.left
      : isPortraitRef
        ? KAYAN_CANVAS.safeX
        : Math.round(width * 0.06);
  const safeRight =
    safeZoneMode === "platform" && isPortraitRef
      ? zones.platformUi.right
      : isPortraitRef
        ? KAYAN_CANVAS.safeX
        : Math.round(width * 0.06);

  const usableW = Math.max(0, width - safeLeft - safeRight);
  const usableH = Math.max(0, height - safeTop - safeBottom);

  const stageContent = (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: disableCamera ? canvasHex : "transparent",
        color: inkHex,
        overflow: "hidden",
      }}
    >
      {/* Subtle Architectural Texture Pattern (configurable per mood) */}
      {moodSpec.pattern === "dots" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgba(15, 23, 42, 0.06) 1.3px, transparent 1.3px)",
            backgroundSize: "38px 38px",
            opacity: moodSpec.patternOpacity,
            maskImage:
              "radial-gradient(ellipse 84% 76% at 50% 48%, black 32%, transparent 100%)",
          }}
        />
      )}

      {/* Editorial-Minimal Crisp Hairline Rules (high-whitespace print feel) */}
      {moodSpec.showEditorialRules && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              top: safeTop - 18,
              left: safeLeft,
              width: usableW,
              height: 1.5,
              background: "rgba(17, 19, 24, 0.18)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              top: safeTop + usableH + 16,
              left: safeLeft,
              width: usableW,
              height: 1.5,
              background: "rgba(17, 19, 24, 0.18)",
            }}
          />
        </>
      )}

      {/* Restrained Top & Bottom KAYAN Hairline Ribbons (premium-light) */}
      {moodSpec.showLightRibbons && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[10px]"
            style={{
              background: `linear-gradient(90deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.purpleHi} 46%, ${KAYAN_COLORS.orange} 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[10px]"
            style={{
              background: `linear-gradient(90deg, ${KAYAN_COLORS.orange} 0%, ${KAYAN_COLORS.purple} 100%)`,
            }}
          />
        </>
      )}

      {/* Platform-Safe Content Container */}
      <div
        className="relative z-10 flex flex-col items-center justify-center"
        style={{
          position: "absolute",
          top: safeTop,
          left: safeLeft,
          width: usableW,
          height: usableH,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {disableCamera ? (
        stageContent
      ) : (
        <CinematicCamera
          theme="light"
          preset={cameraPreset}
          backgroundColor={canvasHex}
          spotlightGradient={spotlightGradient}
          vignetteGradient={moodSpec.vignette}
          enableZoom={enableCameraZoom}
          enableAmbientLight={enableAmbientLight}
          ambientAccentHex={resolvedAccent}
          ambientSecondaryHex={resolvedSecondaryAccent}
          ambientPrimaryOpacity={moodSpec.ambientPrimaryOpacity}
          ambientSecondaryOpacity={moodSpec.ambientSecondaryOpacity}
          enableFilmGrain={enableFilmGrain}
          grainOpacity={moodSpec.grainOpacity}
          seed={cameraSeed}
        >
          {stageContent}
        </CinematicCamera>
      )}
      <SafeZoneOverlay
        showSafeZones={showSafeZones}
        platform={safeZonePlatform}
        captionPosition={captionPosition}
      />
    </AbsoluteFill>
  );
};
