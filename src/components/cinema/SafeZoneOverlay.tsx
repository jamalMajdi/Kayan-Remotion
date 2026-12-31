import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  KAYAN_COLORS,
  KAYAN_FONTS,
  computeSafeZones,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type SafeZoneRatios,
} from "../../brand/tokens";

export interface SafeZoneOverlayProps {
  /** Strictly false by default so QA guides NEVER leak into final renders */
  showSafeZones?: boolean;
  /** Target platform preset ("reels" | "tiktok" | "shorts" | "landscape16x9" | "square1x1") */
  platform?: SafeZonePlatform;
  /** Active caption band placement ("top" | "bottom" | "none") */
  captionPosition?: SafeCaptionPlacement;
  /** Optional ratio overrides */
  overrides?: Partial<SafeZoneRatios>;
  /** Show pixel & percentage labels */
  showLabels?: boolean;
}

const labelStyle: React.CSSProperties = {
  fontFamily: KAYAN_FONTS.mono,
  fontSize: 18,
  fontWeight: 800,
  letterSpacing: "0.04em",
  padding: "4px 10px",
  borderRadius: 8,
  background: "rgba(10, 11, 16, 0.82)",
  color: "#F8FAFC",
  whiteSpace: "nowrap",
};

/**
 * KAYAN Cinema v2.0 — SafeZoneOverlay
 * Non-interactive visual QA guide displaying platform HUD exclusion zones,
 * caption clearance bands, and the unobstructed content area based dynamically
 * on the active composition width and height. Hidden by default (`showSafeZones={false}`).
 */
export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({
  showSafeZones = false,
  platform = "reels",
  captionPosition = "top",
  overrides,
  showLabels = true,
}) => {
  const { width, height } = useVideoConfig();

  if (!showSafeZones) {
    return null;
  }

  const zones = computeSafeZones({
    width,
    height,
    platform,
    captionPosition,
    overrides,
  });

  const { platformUi, captionZone, contentZone, ratios } = zones;
  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <AbsoluteFill
      dir="ltr"
      style={{
        pointerEvents: "none",
        zIndex: 9999,
      }}
    >
      {/* Top Platform UI Exclusion Zone */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: platformUi.top,
          background: "rgba(244, 63, 94, 0.14)",
          borderBottom: `2px dashed ${KAYAN_COLORS.error}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showLabels && (
          <span style={labelStyle}>
            TOP UI · {pct(ratios.topPct)} ({platformUi.top}px) ·{" "}
            {platform.toUpperCase()}
          </span>
        )}
      </div>

      {/* Bottom Platform UI Exclusion Zone */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: platformUi.bottom,
          background: "rgba(244, 63, 94, 0.14)",
          borderTop: `2px dashed ${KAYAN_COLORS.error}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showLabels && (
          <span style={labelStyle}>
            BOTTOM UI · {pct(ratios.bottomPct)} ({platformUi.bottom}px)
          </span>
        )}
      </div>

      {/* Right Platform Action Rail Exclusion Zone */}
      <div
        style={{
          position: "absolute",
          top: platformUi.top,
          bottom: platformUi.bottom,
          right: 0,
          width: platformUi.right,
          background: "rgba(245, 158, 11, 0.14)",
          borderLeft: `2px dashed ${KAYAN_COLORS.warning}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showLabels && (
          <span
            style={{
              ...labelStyle,
              transform: "rotate(-90deg)",
            }}
          >
            RIGHT · {pct(ratios.rightPct)} ({platformUi.right}px)
          </span>
        )}
      </div>

      {/* Left Margin Exclusion Zone */}
      <div
        style={{
          position: "absolute",
          top: platformUi.top,
          bottom: platformUi.bottom,
          left: 0,
          width: platformUi.left,
          background: "rgba(245, 158, 11, 0.12)",
          borderRight: `2px dashed ${KAYAN_COLORS.warning}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showLabels && (
          <span
            style={{
              ...labelStyle,
              fontSize: 14,
              transform: "rotate(-90deg)",
            }}
          >
            L · {pct(ratios.leftPct)}
          </span>
        )}
      </div>

      {/* Dedicated Caption Band (distinct from platform UI and safe content) */}
      {captionZone.placement !== "none" && captionZone.height > 0 && (
        <div
          style={{
            position: "absolute",
            top: captionZone.top,
            left: platformUi.left,
            right: platformUi.right,
            height: captionZone.height,
            background: "rgba(108, 58, 237, 0.16)",
            border: `2px solid ${KAYAN_COLORS.purpleHi}`,
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {showLabels && (
            <span style={labelStyle}>
              CAPTION ({captionZone.placement.toUpperCase()}) · Y={captionZone.top}px
              {captionZone.placement === "top"
                ? ` · PAD TOP ${captionZone.recommendedContentPaddingTop}px`
                : ""}
            </span>
          )}
        </div>
      )}

      {/* Unobstructed Content Safe Area Outline */}
      <div
        style={{
          position: "absolute",
          top: contentZone.top,
          left: contentZone.left,
          width: contentZone.width,
          height: contentZone.height,
          border: `2px dashed ${KAYAN_COLORS.success}`,
          borderRadius: 12,
        }}
      >
        {showLabels && (
          <span
            style={{
              ...labelStyle,
              position: "absolute",
              top: 10,
              left: 10,
              border: `1px solid ${KAYAN_COLORS.success}`,
            }}
          >
            SAFE CONTENT · {contentZone.width}×{contentZone.height}px
          </span>
        )}
      </div>
    </AbsoluteFill>
  );
};
