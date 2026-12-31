import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_CANVAS,
  KAYAN_COLORS,
  VISUAL_MOODS,
  computeSafeZones,
  type CameraPresetName,
  type SafeCaptionPlacement,
  type SafeZoneMode,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { CinematicCamera, SafeZoneOverlay } from "./cinema";

export interface LightContrastFrameProps {
  children: React.ReactNode;
  /** Optional accent color for subtle ambient glow (85/15 philosophy) */
  accentHex?: string;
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
 * KAYAN Cinema v2.1 — LightContrastFrame
 * Premium porcelain light canvas with soft diffused key-light spotlight,
 * subtle vignette depth, pre-baked CPU-safe film grain, and true platform
 * safe-zone alignment (zero intrusion into vertical Reels right-side action rail).
 */
export const LightContrastFrame: React.FC<LightContrastFrameProps> = ({
  children,
  accentHex = COLOR_PHILOSOPHY.accent.brand,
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
  const neutral = COLOR_PHILOSOPHY.neutral.light;
  const moodSpec = VISUAL_MOODS[mood] ?? VISUAL_MOODS["premium-light"];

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
        backgroundColor: disableCamera ? neutral.canvas : "transparent",
        color: neutral.ink,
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

      {/* Restrained Top & Bottom KAYAN Hairline Ribbons */}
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
          backgroundColor={neutral.canvas}
          spotlightGradient={moodSpec.spotlight}
          vignetteGradient={moodSpec.vignette}
          enableZoom={enableCameraZoom}
          enableAmbientLight={enableAmbientLight}
          ambientAccentHex={accentHex}
          ambientSecondaryHex={COLOR_PHILOSOPHY.accent.cta}
          ambientPrimaryOpacity={moodSpec.ambientPrimaryOpacity}
          ambientSecondaryOpacity={moodSpec.ambientSecondaryOpacity}
          enableFilmGrain={enableFilmGrain}
          seed="kayan-light-shell"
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
