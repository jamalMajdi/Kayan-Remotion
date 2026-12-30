import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { KAYAN_COLORS } from "../brand/tokens";

interface ProgressBarProps {
  theme?: "dark" | "light";
}

/**
 * Sleek 3px top timeline progress hairline that adapts automatically to dark/light scenes.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({ theme = "dark" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct =
    durationInFrames > 1 ? (frame / (durationInFrames - 1)) * 100 : 0;
  const isLight = theme === "light";

  return (
    <div
      dir="ltr"
      className="pointer-events-none absolute inset-x-0 top-0 z-50 h-[3px]"
      style={{
        backgroundColor: isLight
          ? "rgba(15, 23, 42, 0.16)"
          : "rgba(255, 255, 255, 0.12)",
      }}
    >
      <div
        style={{
          width: `${Math.min(100, Math.max(0, progressPct)).toFixed(2)}%`,
          height: "100%",
          background: isLight
            ? `linear-gradient(90deg, ${KAYAN_COLORS.lightInk} 0%, ${KAYAN_COLORS.purple} 52%, ${KAYAN_COLORS.orange} 100%)`
            : `linear-gradient(90deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
          boxShadow: isLight
            ? "0 0 10px rgba(108, 58, 237, 0.45)"
            : "0 0 12px rgba(108, 58, 237, 0.78)",
        }}
      />
    </div>
  );
};
