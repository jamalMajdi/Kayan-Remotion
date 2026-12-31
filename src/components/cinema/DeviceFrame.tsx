import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_BRAND,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
  MOTION_EASING,
  MOTION_INTENSITY,
  STUDIO_BORDERS,
  STUDIO_SHADOWS,
  STUDIO_SURFACES,
  resolveKineticPacing,
  type CinemaTheme,
  type MotionIntensity,
} from "../../brand/tokens";

export type DeviceFrameVariant = "phone" | "browser";

export interface DeviceFrameProps {
  children: React.ReactNode;
  variant?: DeviceFrameVariant;
  theme?: CinemaTheme;
  /** Optional width in px (defaults: phone 460, browser 860) */
  width?: number;
  /** Optional height in px (defaults: phone 860, browser 620) */
  height?: number;
  /** Browser address bar text (used in `variant="browser"`) */
  url?: string;
  /** Optional browser title pill on right side of top bar */
  badge?: string;
  /** Phone status bar time string (used in `variant="phone"`) */
  statusTime?: string;
  /** Enable subtle CSS 3D perspective tilt */
  perspective3D?: boolean;
  /** Perspective distance in px */
  perspectivePx?: number;
  /** Resting X rotation in degrees */
  rotateXDeg?: number;
  /** Resting Y rotation in degrees */
  rotateYDeg?: number;
  /** Enable subtle living drift across the scene */
  livingDrift?: boolean;
  /** Frame when entrance starts */
  enterDelayFrames?: number;
  /** Entrance duration in frames (defaults to FPS-scaled kinetic fastEntrance) */
  enterDurationFrames?: number;
  /** Optional frame when exit starts (if omitted, stays visible until Sequence ends) */
  exitStartFrame?: number;
  /** Exit duration in frames */
  exitDurationFrames?: number;
  /** Motion intensity */
  intensity?: MotionIntensity;
  /** Inner viewport padding */
  viewportPadding?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * KAYAN Cinema v2.0 — DeviceFrame
 * Minimalist Phone and Browser mockup frames with realistic yet restrained bezels,
 * subtle CSS 3D perspective, reflective top rim, multi-layered shadows, and
 * scene-synchronized entrance/exit motion.
 */
export const DeviceFrame: React.FC<DeviceFrameProps> = ({
  children,
  variant = "browser",
  theme = "dark",
  width,
  height,
  url = KAYAN_BRAND.domain.toLowerCase(),
  badge,
  statusTime = "9:41",
  perspective3D = true,
  perspectivePx = 1500,
  rotateXDeg = 3.5,
  rotateYDeg = -4.5,
  livingDrift = true,
  enterDelayFrames = 0,
  enterDurationFrames,
  exitStartFrame,
  exitDurationFrames,
  intensity = "balanced",
  viewportPadding = 0,
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pacing = resolveKineticPacing(fps);
  const enterDur = enterDurationFrames ?? pacing.fastEntrance;
  const exitDur = exitDurationFrames ?? pacing.transition;
  const motion = MOTION_INTENSITY[intensity];
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const shadows = STUDIO_SHADOWS[theme];
  const surf = STUDIO_SURFACES[theme];
  const isDark = theme === "dark";

  const resolvedWidth = width ?? (variant === "phone" ? 460 : 860);
  const resolvedHeight = height ?? (variant === "phone" ? 860 : 620);

  // Synchronized entrance
  const localEnter = Math.max(0, frame - enterDelayFrames);
  const enterSp = spring({
    frame: localEnter,
    fps,
    config: KAYAN_SPRINGS.cinemaGentle,
    durationInFrames: Math.max(enterDur, pacing.fastEntrance),
  });
  const enterOpacity = interpolate(
    localEnter,
    [0, Math.max(3, Math.round(enterDur * 0.5))],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Optional synchronized exit
  const exitProgress =
    typeof exitStartFrame === "number"
      ? interpolate(
          frame,
          [exitStartFrame, exitStartFrame + Math.max(1, exitDur)],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: MOTION_EASING.cinemaWhip,
          }
        )
      : 0;

  const opacity = enterOpacity * (1 - exitProgress);
  const t = frame / fps;

  // Subtle living tilt drift
  const driftRx = livingDrift
    ? Math.sin(t * 0.8) * 1.1 * motion.tiltScale
    : 0;
  const driftRy = livingDrift
    ? Math.cos(t * 0.65) * 1.4 * motion.tiltScale
    : 0;

  const rx = perspective3D
    ? rotateXDeg * motion.tiltScale * (0.4 + 0.6 * enterSp) +
      driftRx -
      exitProgress * 5 * motion.tiltScale
    : 0;
  const ry = perspective3D
    ? rotateYDeg * motion.tiltScale * (0.4 + 0.6 * enterSp) +
      driftRy +
      exitProgress * 6 * motion.tiltScale
    : 0;

  const translateY =
    (1 - enterSp) * 34 * motion.travelScale -
    exitProgress * 26 * motion.travelScale;
  const scale =
    (1 - 0.05 * motion.scaleDelta * (1 - enterSp)) *
    (1 - 0.04 * motion.scaleDelta * exitProgress);

  const outerRadius =
    variant === "phone"
      ? STUDIO_BORDERS.radius.devicePhone
      : STUDIO_BORDERS.radius.deviceBrowser;

  const frameBorderColor = isDark
    ? "rgba(255, 255, 255, 0.16)"
    : "rgba(15, 23, 42, 0.14)";
  const chassisBg = isDark
    ? "linear-gradient(160deg, #1A202E 0%, #0D1119 100%)"
    : "linear-gradient(160deg, #FFFFFF 0%, #E2E8F0 100%)";
  const screenBg = isDark ? "#0B0E14" : "#FFFFFF";

  const transformString = perspective3D
    ? `perspective(${perspectivePx}px) translate3d(0, ${translateY.toFixed(2)}px, 0) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${scale.toFixed(4)})`
    : `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: resolvedWidth,
        height: resolvedHeight,
        opacity,
        transform: transformString,
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {/* Hardware Chassis */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          borderRadius: outerRadius,
          padding: variant === "phone" ? 14 : 0,
          background: chassisBg,
          border: `${STUDIO_BORDERS.width.standard}px solid ${frameBorderColor}`,
          boxShadow: `${shadows.device}, ${surf.innerHighlight}`,
          overflow: "hidden",
        }}
      >
        {/* Top Specular Bezel Edge */}
        <div
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            top: 0,
            left: "8%",
            right: "8%",
            height: 1.5,
            zIndex: 5,
            background: surf.topEdge,
          }}
        />

        {variant === "phone" ? (
          /* Phone Screen Container */
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              flex: 1,
              borderRadius: outerRadius - 12,
              background: screenBg,
              border: `1px solid ${neutral.hairline}`,
              overflow: "hidden",
            }}
          >
            {/* Minimal Status Bar + Dynamic Island */}
            <div
              dir="ltr"
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: 52,
                padding: "0 28px",
                flexShrink: 0,
                borderBottom: `1px solid ${neutral.hairline}`,
              }}
            >
              <span
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 700,
                  color: neutral.inkSecondary,
                }}
              >
                {statusTime}
              </span>
              <span
                aria-hidden="true"
                style={{
                  width: 96,
                  height: 24,
                  borderRadius: STUDIO_BORDERS.radius.pill,
                  background: isDark ? "#05070B" : "#0F172A",
                  border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.18)"}`,
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 12,
                    borderRadius: 4,
                    border: `1.5px solid ${neutral.inkMuted}`,
                    padding: 2,
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      width: "80%",
                      height: "100%",
                      borderRadius: 2,
                      background: neutral.inkSecondary,
                    }}
                  />
                </span>
              </span>
            </div>

            {/* Phone Viewport Content */}
            <div
              style={{
                position: "relative",
                flex: 1,
                overflow: "hidden",
                padding: viewportPadding,
              }}
            >
              {children}
            </div>

            {/* Minimal Home Indicator */}
            <div
              aria-hidden="true"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: 26,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 124,
                  height: 5,
                  borderRadius: STUDIO_BORDERS.radius.pill,
                  background: isDark
                    ? "rgba(255,255,255,0.22)"
                    : "rgba(15,23,42,0.20)",
                }}
              />
            </div>
          </div>
        ) : (
          /* Browser Window Container */
          <>
            {/* Minimal Browser Chrome Bar */}
            <div
              dir="ltr"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: 54,
                padding: "0 22px",
                flexShrink: 0,
                background: isDark
                  ? "rgba(255, 255, 255, 0.035)"
                  : "rgba(15, 23, 42, 0.035)",
                borderBottom: `1px solid ${neutral.hairline}`,
              }}
            >
              {/* Window Controls */}
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "9999px",
                    background: isDark
                      ? "rgba(244, 63, 94, 0.78)"
                      : "#FB7185",
                  }}
                />
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "9999px",
                    background: isDark
                      ? "rgba(245, 158, 11, 0.78)"
                      : "#FBBF24",
                  }}
                />
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "9999px",
                    background: isDark
                      ? "rgba(34, 197, 94, 0.78)"
                      : "#4ADE80",
                  }}
                />
              </div>

              {/* Clean Address Bar Pill */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: Math.min(340, Math.round(resolvedWidth * 0.44)),
                  height: 32,
                  padding: "0 18px",
                  borderRadius: STUDIO_BORDERS.radius.pill,
                  background: isDark
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(255, 255, 255, 0.85)",
                  border: `1px solid ${neutral.hairline}`,
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 600,
                  color: neutral.inkMuted,
                }}
              >
                {url}
              </div>

              {/* Optional Right Badge or Symmetry Spacer */}
              <div
                style={{
                  minWidth: 54,
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                {badge && (
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: STUDIO_BORDERS.radius.pill,
                      background: isDark
                        ? "rgba(255, 255, 255, 0.06)"
                        : "rgba(15, 23, 42, 0.06)",
                      border: `1px solid ${neutral.hairline}`,
                      fontFamily: KAYAN_FONTS.mono,
                      fontSize: 15,
                      fontWeight: 700,
                      color: neutral.inkSecondary,
                    }}
                  >
                    {badge}
                  </span>
                )}
              </div>
            </div>

            {/* Browser Viewport Content */}
            <div
              style={{
                position: "relative",
                flex: 1,
                background: screenBg,
                overflow: "hidden",
                padding: viewportPadding,
              }}
            >
              {children}
            </div>
          </>
        )}

        {/* Restrained Diagonal Glass Reflection Overlay */}
        <div
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            zIndex: 4,
            background: isDark
              ? "linear-gradient(128deg, rgba(255,255,255,0.05) 0%, transparent 32%, transparent 100%)"
              : "linear-gradient(128deg, rgba(255,255,255,0.36) 0%, transparent 34%, transparent 100%)",
          }}
        />
      </div>
    </div>
  );
};
