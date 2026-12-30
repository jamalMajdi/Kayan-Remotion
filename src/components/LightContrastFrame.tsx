import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { KAYAN_COLORS } from "../brand/tokens";

interface LightContrastFrameProps {
  children: React.ReactNode;
}

/**
 * Crisp #F8FAFC Light Contrast Studio Backdrop with flowing top & bottom
 * KAYAN brand ribbons (#6C3AED -> #E14B22) and soft ambient lighting spots.
 */
export const LightContrastFrame: React.FC<LightContrastFrameProps> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const orbShiftX = Math.sin(t * 0.9) * 34;
  const orbShiftY = Math.cos(t * 0.7) * 26;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: KAYAN_COLORS.lightBg,
        color: KAYAN_COLORS.lightInk,
        overflow: "hidden",
      }}
    >
      {/* Soft Ambient Studio Glows */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          left: -140 + orbShiftX,
          top: -80 + orbShiftY,
          width: 680,
          height: 680,
          background:
            "radial-gradient(circle, rgba(108,58,237,0.12) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          right: -140 - orbShiftX,
          bottom: -60 - orbShiftY,
          width: 700,
          height: 700,
          background:
            "radial-gradient(circle, rgba(225,75,34,0.11) 0%, transparent 70%)",
          filter: "blur(44px)",
        }}
      />

      {/* Subtle Crisp Architectural Dot Pattern */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.06) 1.5px, transparent 1.5px)",
          backgroundSize: "38px 38px",
          opacity: 0.7,
        }}
      />

      {/* Flowing Top KAYAN Brand Ribbon */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[24px]"
        style={{
          background: `linear-gradient(90deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.purpleHi} 46%, ${KAYAN_COLORS.orange} 100%)`,
          boxShadow: "0 8px 28px rgba(108, 58, 237, 0.28)",
        }}
      />

      {/* Flowing Bottom KAYAN Brand Ribbon */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[24px]"
        style={{
          background: `linear-gradient(90deg, ${KAYAN_COLORS.orange} 0%, ${KAYAN_COLORS.purple} 100%)`,
          boxShadow: "0 -8px 28px rgba(225, 75, 34, 0.26)",
        }}
      />

      {/* Safe Zone Content Container (900 x 1440 centered cleanly) */}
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
