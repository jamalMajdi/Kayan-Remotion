import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_CANVAS,
  KAYAN_COLORS,
  KAYAN_FONTS,
  STUDIO_BORDERS,
  STUDIO_SHADOWS,
  STUDIO_SURFACES,
  VISUAL_MOODS,
  computeSafeZones,
  type CameraPresetName,
  type SafeCaptionPlacement,
  type SafeZoneMode,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { CinematicCamera, SafeZoneOverlay } from "./cinema";
import { LightContrastFrame } from "./LightContrastFrame";

export type SceneTheme = "dark" | "light";

export interface SceneShellProps {
  theme?: SceneTheme;
  accentHex?: string;
  children: React.ReactNode;
  /** Reusable visual mood treatment ("cinematic-dark" | "premium-light" | "tech-env" | "editorial-minimal" | "ad-impact") */
  mood?: VisualMood;
  /** Camera motion preset (default "subtle" for crisp, non-distracting motion) */
  cameraPreset?: CameraPresetName;
  /** Disable inner CinematicCamera when wrapped by an outer camera (prevents duplicate zoom/grain) */
  disableCamera?: boolean;
  /** Independently toggle camera zoom */
  enableCameraZoom?: boolean;
  /** Independently toggle deterministic noise2D ambient lighting */
  enableAmbientLight?: boolean;
  /** Independently toggle ultra-subtle film grain */
  enableFilmGrain?: boolean;
  /** Safe-zone horizontal alignment ("platform" keeps vertical 9:16 clear of right 15% HUD rail) */
  safeZoneMode?: SafeZoneMode;
  /** Optional QA SafeZone overlay (strictly false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * KAYAN Cinema v2.1 — SceneShell
 * Unified Dark/Light Studio Canvas supporting 5 configurable Visual Moods,
 * zero-blur radial lighting & vignette depth, pre-baked CPU-safe film grain,
 * and platform-accurate safe zones (`right: 15%` clear on vertical Reels).
 */
export const SceneShell: React.FC<SceneShellProps> = ({
  theme = "dark",
  accentHex = COLOR_PHILOSOPHY.accent.brand,
  children,
  mood,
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
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  if (theme === "light") {
    return (
      <LightContrastFrame
        accentHex={accentHex}
        mood={mood === "editorial-minimal" ? "editorial-minimal" : "premium-light"}
        cameraPreset={cameraPreset}
        disableCamera={disableCamera}
        enableCameraZoom={enableCameraZoom}
        enableAmbientLight={enableAmbientLight}
        enableFilmGrain={enableFilmGrain}
        safeZoneMode={safeZoneMode}
        showSafeZones={showSafeZones}
        safeZonePlatform={safeZonePlatform}
        captionPosition={captionPosition}
      >
        {children}
      </LightContrastFrame>
    );
  }

  const resolvedMood: VisualMood = mood ?? "cinematic-dark";
  const moodSpec = VISUAL_MOODS[resolvedMood];
  const neutral = COLOR_PHILOSOPHY.neutral.dark;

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
        backgroundColor: disableCamera ? moodSpec.canvas : "transparent",
        color: neutral.ink,
        overflow: "hidden",
      }}
    >
      {/* Zero-Blur Soft Diagonal Brand Streaks (soft multi-stop gradient — no CSS filter:blur!) */}
      {moodSpec.showDiagonalAccents && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              top: -130,
              left: -260,
              width: 880,
              height: 110,
              background:
                "linear-gradient(180deg, transparent 0%, rgba(108,58,237,0.14) 50%, transparent 100%)",
              transform: `translate3d(${(Math.sin(t * 0.5) * 16).toFixed(1)}px, ${(Math.sin(t * 0.5) * 16).toFixed(1)}px, 0) rotate(-38deg)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              bottom: -120,
              right: -250,
              width: 880,
              height: 110,
              background:
                "linear-gradient(180deg, transparent 0%, rgba(225,75,34,0.14) 50%, transparent 100%)",
              transform: `translate3d(${(-Math.cos(t * 0.48) * 14).toFixed(1)}px, ${(-Math.cos(t * 0.48) * 14).toFixed(1)}px, 0) rotate(-38deg)`,
            }}
          />
        </>
      )}

      {/* Architectural Surface Texture (Grid / Tech Coordinates / None per Mood) */}
      {moodSpec.pattern === "grid" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,${moodSpec.patternOpacity}) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,${moodSpec.patternOpacity}) 1px, transparent 1px)`,
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 78% 68% at 50% 46%, black 22%, transparent 100%)",
          }}
        />
      )}

      {moodSpec.pattern === "coordinates" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(rgba(56,189,248,${moodSpec.patternOpacity * 3.2}) 1.5px, transparent 1.5px), linear-gradient(rgba(56,189,248,${moodSpec.patternOpacity}) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,${moodSpec.patternOpacity}) 1px, transparent 1px)`,
            backgroundSize: "64px 64px, 64px 64px, 64px 64px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 46%, black 24%, transparent 100%)",
          }}
        />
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
          theme="dark"
          preset={cameraPreset}
          backgroundColor={moodSpec.canvas}
          spotlightGradient={moodSpec.spotlight}
          vignetteGradient={moodSpec.vignette}
          enableZoom={enableCameraZoom}
          enableAmbientLight={enableAmbientLight}
          ambientAccentHex={accentHex}
          ambientSecondaryHex={COLOR_PHILOSOPHY.accent.cta}
          ambientPrimaryOpacity={moodSpec.ambientPrimaryOpacity}
          ambientSecondaryOpacity={moodSpec.ambientSecondaryOpacity}
          enableFilmGrain={enableFilmGrain}
          seed={`kayan-${resolvedMood}`}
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

interface StepBadgePillProps {
  stepBadge?: string;
  stepLabel?: string;
  theme?: SceneTheme;
}

export const StepBadgePill: React.FC<StepBadgePillProps> = ({
  stepBadge,
  stepLabel = "الخطوة",
  theme = "dark",
}) => {
  if (!stepBadge) return null;
  const isLight = theme === "light";
  const surf = STUDIO_SURFACES[theme];
  const shadows = STUDIO_SHADOWS[theme];

  return (
    <div
      dir="rtl"
      className="inline-flex items-center gap-3 rounded-full py-1.5 pl-3 pr-5"
      style={{
        background: isLight
          ? COLOR_PHILOSOPHY.neutral.light.surfaceElevated
          : COLOR_PHILOSOPHY.neutral.dark.surfaceElevated,
        border: `${STUDIO_BORDERS.width.standard}px solid ${surf.border}`,
        boxShadow: shadows.sm,
      }}
    >
      <span
        dir="ltr"
        className="inline-flex h-[40px] min-w-[60px] items-center justify-center rounded-full px-3 text-white"
        style={{
          background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
          boxShadow: "0 4px 16px rgba(108, 58, 237, 0.32)",
          fontFamily: KAYAN_FONTS.mono,
          fontSize: 24,
          fontWeight: 900,
        }}
      >
        {stepBadge}
      </span>
      <span
        style={{
          fontFamily: KAYAN_FONTS.display,
          fontSize: 27,
          fontWeight: 800,
          color: isLight
            ? COLOR_PHILOSOPHY.neutral.light.ink
            : COLOR_PHILOSOPHY.neutral.dark.ink,
        }}
      >
        {stepLabel}
      </span>
    </div>
  );
};
