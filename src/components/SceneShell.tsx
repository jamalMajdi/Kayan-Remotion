import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS } from "../brand/tokens";
import { LightContrastFrame } from "./LightContrastFrame";

export type SceneTheme = "dark" | "light";

interface SceneShellProps {
  theme?: SceneTheme;
  accentHex?: string;
  children: React.ReactNode;
}

/**
 * Unified Dark/Light Studio Canvas shared across all KAYAN Remotion templates.
 * - `theme="light"` delegates cleanly to `LightContrastFrame` (#F8FAFC + top/bottom ribbons).
 * - `theme="dark"` renders animated ambient KAYAN lighting, diagonal 45° accents, and subtle grid.
 */
export const SceneShell: React.FC<SceneShellProps> = ({
  theme = "dark",
  accentHex = KAYAN_COLORS.purple,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (theme === "light") {
    return <LightContrastFrame>{children}</LightContrastFrame>;
  }

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: KAYAN_COLORS.void,
        color: KAYAN_COLORS.white,
        overflow: "hidden",
      }}
    >
      {/* Animated Ambient Studio Glows */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          left: -170 + Math.sin(t * 0.75) * 48,
          top: -110 + Math.cos(t * 0.65) * 38,
          width: 760,
          height: 760,
          background: `radial-gradient(circle, ${accentHex}55 0%, transparent 68%)`,
          filter: "blur(64px)",
        }}
      />
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          right: -160 + Math.cos(t * 0.8) * 44,
          bottom: -100 + Math.sin(t * 0.6) * 40,
          width: 720,
          height: 720,
          background:
            "radial-gradient(circle, rgba(225,75,34,0.28) 0%, transparent 68%)",
          filter: "blur(64px)",
        }}
      />

      {/* Signature 45° KAYAN Diagonal Light Streaks */}
      <div
        className="pointer-events-none absolute"
        style={{
          top: -110,
          left: -240,
          width: 900,
          height: 100,
          background:
            "linear-gradient(90deg, transparent, rgba(108,58,237,0.28), rgba(157,107,255,0.42), transparent)",
          transform: `translate3d(${(Math.sin(t * 0.65) * 24).toFixed(1)}px, ${(Math.sin(t * 0.65) * 24).toFixed(1)}px, 0) rotate(-38deg)`,
          filter: "blur(10px)",
        }}
      />
      <div
        className="pointer-events-none absolute"
        style={{
          bottom: -100,
          right: -230,
          width: 900,
          height: 100,
          background:
            "linear-gradient(90deg, transparent, rgba(225,75,34,0.30), rgba(255,120,56,0.42), transparent)",
          transform: `translate3d(${(-Math.cos(t * 0.6) * 22).toFixed(1)}px, ${(-Math.cos(t * 0.6) * 22).toFixed(1)}px, 0) rotate(-38deg)`,
          filter: "blur(10px)",
        }}
      />

      {/* Subtle Architectural Grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 80% 72% at 50% 48%, black 25%, transparent 100%)",
        }}
      />

      {/* Safe Zone Content Container (900 x 1440) */}
      <div
        className="relative z-10 flex flex-col items-center justify-center"
        style={{
          position: "absolute",
          top: 140,
          left: 90,
          width: 900,
          height: 1440,
        }}
      >
        {children}
      </div>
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

  return (
    <div
      dir="rtl"
      className="inline-flex items-center gap-3.5 rounded-full py-2 pl-3.5 pr-6"
      style={{
        background: isLight ? "#FFFFFF" : "rgba(15, 20, 25, 0.90)",
        border: isLight
          ? "2px solid rgba(108, 58, 237, 0.36)"
          : "2px solid rgba(157, 107, 255, 0.62)",
        boxShadow: isLight
          ? "0 10px 28px rgba(15, 23, 42, 0.08)"
          : "0 12px 32px rgba(108, 58, 237, 0.34)",
      }}
    >
      <span
        dir="ltr"
        className="inline-flex h-[50px] min-w-[72px] items-center justify-center rounded-full px-3.5 text-white"
        style={{
          background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
          boxShadow: "0 0 24px rgba(225, 75, 34, 0.48)",
          fontFamily: KAYAN_FONTS.mono,
          fontSize: 32,
          fontWeight: 900,
        }}
      >
        {stepBadge}
      </span>
      <span
        style={{
          fontFamily: KAYAN_FONTS.display,
          fontSize: 32,
          fontWeight: 900,
          color: isLight ? KAYAN_COLORS.lightInk : "rgba(255,255,255,0.92)",
        }}
      >
        {stepLabel}
      </span>
    </div>
  );
};
