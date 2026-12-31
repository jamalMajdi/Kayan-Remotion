import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_CANVAS,
  KAYAN_COLORS,
  type CameraPresetName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
} from "../brand/tokens";
import { CinematicCamera, SafeZoneOverlay } from "./cinema";

export interface LightContrastFrameProps {
  children: React.ReactNode;
  /** Optional accent color for subtle ambient glow (85/15 philosophy) */
  accentHex?: string;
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
  /** Optional QA SafeZone overlay (strictly false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * KAYAN Cinema v2.0 — LightContrastFrame
 * Crisp #F8FAFC neutral light studio canvas (85% calm surface / 15% brand ribbons),
 * powered by controllable CinematicCamera (subtle zoom, deterministic noise2D ambient light,
 * lightweight tiled film grain) with zero duplicated effects when composed via SceneShell.
 */
export const LightContrastFrame: React.FC<LightContrastFrameProps> = ({
  children,
  accentHex = COLOR_PHILOSOPHY.accent.brand,
  cameraPreset = "subtle",
  disableCamera = false,
  enableCameraZoom = true,
  enableAmbientLight = true,
  enableFilmGrain = true,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition = "top",
}) => {
  const { width, height } = useVideoConfig();
  const neutral = COLOR_PHILOSOPHY.neutral.light;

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
      {/* Subtle Crisp Architectural Dot Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.055) 1.4px, transparent 1.4px)",
          backgroundSize: "38px 38px",
          opacity: 0.65,
        }}
      />

      {/* Restrained Top KAYAN Brand Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[16px]"
        style={{
          background: `linear-gradient(90deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.purpleHi} 46%, ${KAYAN_COLORS.orange} 100%)`,
          boxShadow: "0 6px 22px rgba(108, 58, 237, 0.22)",
        }}
      />

      {/* Restrained Bottom KAYAN Brand Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[16px]"
        style={{
          background: `linear-gradient(90deg, ${KAYAN_COLORS.orange} 0%, ${KAYAN_COLORS.purple} 100%)`,
          boxShadow: "0 -6px 22px rgba(225, 75, 34, 0.20)",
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
          theme="light"
          preset={cameraPreset}
          enableZoom={enableCameraZoom}
          enableAmbientLight={enableAmbientLight}
          ambientAccentHex={accentHex}
          ambientSecondaryHex={COLOR_PHILOSOPHY.accent.cta}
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
