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
  type CameraPresetName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
} from "../brand/tokens";
import { CinematicCamera, SafeZoneOverlay } from "./cinema";
import { LightContrastFrame } from "./LightContrastFrame";

export type SceneTheme = "dark" | "light";

export interface SceneShellProps {
  theme?: SceneTheme;
  accentHex?: string;
  children: React.ReactNode;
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
  /** Optional QA SafeZone overlay (strictly false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * KAYAN Cinema v2.0 — SceneShell
 * Unified Dark/Light Studio Canvas shared across all KAYAN Remotion templates:
 * - `theme="light"` delegates cleanly to `LightContrastFrame` without duplicating camera/grain layers.
 * - `theme="dark"` wraps a calm 85% neutral obsidian canvas inside `CinematicCamera`
 *   with deterministic noise2D ambient glow, architectural hairline grid, and subtle film grain.
 */
export const SceneShell: React.FC<SceneShellProps> = ({
  theme = "dark",
  accentHex = COLOR_PHILOSOPHY.accent.brand,
  children,
  cameraPreset = "subtle",
  disableCamera = false,
  enableCameraZoom = true,
  enableAmbientLight = true,
  enableFilmGrain = true,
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
        cameraPreset={cameraPreset}
        disableCamera={disableCamera}
        enableCameraZoom={enableCameraZoom}
        enableAmbientLight={enableAmbientLight}
        enableFilmGrain={enableFilmGrain}
        showSafeZones={showSafeZones}
        safeZonePlatform={safeZonePlatform}
        captionPosition={captionPosition}
      >
        {children}
      </LightContrastFrame>
    );
  }

  const neutral = COLOR_PHILOSOPHY.neutral.dark;
  const isPortraitRef =
    width === KAYAN_CANVAS.width && height === KAYAN_CANVAS.height;
  const safeTop = isPortraitRef ? KAYAN_CANVAS.safeTop : Math.round(height * 0.08);
  const safeBottom = isPortraitRef
    ? KAYAN_CANVAS.safeBottom
    : Math.round(height * 0.12);
  const safeX = isPortraitRef ? KAYAN_CANVAS.safeX : Math.round(width * 0.06);
  const usableW = Math.max(0, width - safeX * 2);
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
      {/* Restrained Signature 45° KAYAN Diagonal Light Streaks (subtle 15% accent) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          top: -120,
          left: -250,
          width: 860,
          height: 84,
          background:
            "linear-gradient(90deg, transparent, rgba(108,58,237,0.18), rgba(157,107,255,0.28), transparent)",
          transform: `translate3d(${(Math.sin(t * 0.55) * 18).toFixed(1)}px, ${(Math.sin(t * 0.55) * 18).toFixed(1)}px, 0) rotate(-38deg)`,
          filter: "blur(10px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          bottom: -110,
          right: -240,
          width: 860,
          height: 84,
          background:
            "linear-gradient(90deg, transparent, rgba(225,75,34,0.18), rgba(255,120,56,0.26), transparent)",
          transform: `translate3d(${(-Math.cos(t * 0.5) * 16).toFixed(1)}px, ${(-Math.cos(t * 0.5) * 16).toFixed(1)}px, 0) rotate(-38deg)`,
          filter: "blur(10px)",
        }}
      />

      {/* Subtle Architectural Hairline Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 80% 72% at 50% 48%, black 25%, transparent 100%)",
        }}
      />

      {/* Safe Zone Content Container */}
      <div
        className="relative z-10 flex flex-col items-center justify-center"
        style={{
          position: "absolute",
          top: safeTop,
          left: safeX,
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
          enableZoom={enableCameraZoom}
          enableAmbientLight={enableAmbientLight}
          ambientAccentHex={accentHex}
          ambientSecondaryHex={COLOR_PHILOSOPHY.accent.cta}
          enableFilmGrain={enableFilmGrain}
          seed="kayan-dark-shell"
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
      className="inline-flex items-center gap-3.5 rounded-full py-2 pl-3.5 pr-6"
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
        className="inline-flex h-[46px] min-w-[68px] items-center justify-center rounded-full px-3.5 text-white"
        style={{
          background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
          boxShadow: "0 6px 20px rgba(108, 58, 237, 0.34)",
          fontFamily: KAYAN_FONTS.mono,
          fontSize: 28,
          fontWeight: 900,
        }}
      >
        {stepBadge}
      </span>
      <span
        style={{
          fontFamily: KAYAN_FONTS.display,
          fontSize: 30,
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
