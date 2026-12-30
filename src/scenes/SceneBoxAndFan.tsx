import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";
import { BoundingBoxSelect } from "../components/BoundingBoxSelect";
import { FannedCards3D, type FannedCardItem } from "../components/FannedCards3D";

const CARDS: [FannedCardItem, FannedCardItem, FannedCardItem] = [
  {
    num: "01",
    title: "الميزانية",
    sub: "تقدير دقيق للتكلفة",
    icon: "budget",
    accent: KAYAN_COLORS.purple,
    fillPct: 84,
  },
  {
    num: "02",
    title: "الميزات MVP",
    sub: "الأساسيات فقط للانطلاق",
    icon: "mvp",
    accent: KAYAN_COLORS.orange,
    fillPct: 94,
  },
  {
    num: "03",
    title: "الجدول الزمني",
    sub: "خطة تنفيذ أسبوعية",
    icon: "timeline",
    accent: KAYAN_COLORS.info,
    fillPct: 78,
  },
];

/**
 * Scene 1 (0.00 - 3.20s): Dark glowing atmosphere + 3D layered headline
 * "خطّط تطبيقك مجاناً" -> Bounding Box drag around "مجاناً" ->
 * Headline lifts smoothly up + 3 equal-height 3D fanned cards pop below.
 */
export const SceneBoxAndFan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gentle cinematic camera push-in
  const camScale = interpolate(frame, [0, 200], [1.0, 1.032], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camDriftY = Math.sin(t * 1.1) * 5;

  // Headline entrance + Phase 2 lift (starts at 1.45s = frame 87)
  const headSpring = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const phase2U = interpolate(frame, [87, 112], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headY = interpolate(phase2U, [0, 1], [410, 24]) + (1 - headSpring) * 44;
  const headScale =
    interpolate(phase2U, [0, 1], [1.06, 0.88]) * (0.88 + 0.12 * headSpring);

  // Subtle ambient background glow motion
  const purpleX = -180 + Math.sin(t * 0.8) * 55;
  const purpleY = -120 + Math.cos(t * 0.7) * 42;
  const orangeX = -160 + Math.cos(t * 0.9) * 50;
  const orangeY = -100 + Math.sin(t * 0.65) * 46;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: KAYAN_COLORS.void,
        overflow: "hidden",
      }}
    >
      {/* Animated Ambient KAYAN Brand Lighting */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          left: purpleX,
          top: purpleY,
          width: 780,
          height: 780,
          background:
            "radial-gradient(circle, rgba(108,58,237,0.38) 0%, transparent 68%)",
          filter: "blur(60px)",
        }}
      />
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          right: orangeX,
          bottom: orangeY,
          width: 760,
          height: 760,
          background:
            "radial-gradient(circle, rgba(225,75,34,0.30) 0%, transparent 68%)",
          filter: "blur(64px)",
        }}
      />

      {/* Signature 45-degree KAYAN Diagonal Light Ribbons */}
      <div
        className="pointer-events-none absolute"
        style={{
          top: -120,
          left: -260,
          width: 920,
          height: 110,
          background:
            "linear-gradient(90deg, transparent, rgba(108,58,237,0.32), rgba(157,107,255,0.48), transparent)",
          transform: `translate3d(${(Math.sin(t * 0.7) * 28).toFixed(1)}px, ${(Math.sin(t * 0.7) * 28).toFixed(1)}px, 0) rotate(-38deg)`,
          filter: "blur(10px)",
        }}
      />
      <div
        className="pointer-events-none absolute"
        style={{
          bottom: -100,
          right: -240,
          width: 920,
          height: 110,
          background:
            "linear-gradient(90deg, transparent, rgba(225,75,34,0.34), rgba(255,120,56,0.48), transparent)",
          transform: `translate3d(${(-Math.cos(t * 0.65) * 26).toFixed(1)}px, ${(-Math.cos(t * 0.65) * 26).toFixed(1)}px, 0) rotate(-38deg)`,
          filter: "blur(10px)",
        }}
      />

      {/* Subtle Dark Architectural Grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 48%, black 25%, transparent 100%)",
        }}
      />

      {/* Camera World inside Safe Zone (900 x 1440) */}
      <div
        className="relative"
        style={{
          position: "absolute",
          top: 140,
          left: 90,
          width: 900,
          height: 1440,
          transform: `translate3d(0, ${camDriftY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
        }}
      >
        {/* Phase 1 & 2 Headline */}
        <div
          className="absolute inset-x-0 top-0 z-20 flex flex-col items-center text-center"
          style={{
            opacity: Math.min(1, frame / 10),
            transform: `translate3d(0, ${headY.toFixed(1)}px, 0) scale(${headScale.toFixed(4)})`,
          }}
        >
          <h1
            className="m-0 text-white"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 108,
              fontWeight: 900,
              lineHeight: 1.5,
              textShadow:
                "0 2px 0 #312E81, 0 5px 0 #1E1B4B, 0 9px 0 #0F172A, 0 22px 54px rgba(0, 0, 0, 0.88)",
            }}
          >
            خطّط تطبيقك
            <br />
            <BoundingBoxSelect
              word="مجاناً"
              badgeText="FREE 100%"
              cursorStartFrame={10}
              dragStartFrame={28}
              dragEndFrame={62}
            />
          </h1>
        </div>

        {/* Phase 2: 3 Equal-Height 3D Glassmorphic Fanned Cards */}
        <div
          className="absolute inset-x-0 z-10"
          style={{
            top: 470,
          }}
        >
          <FannedCards3D cards={CARDS} startFrames={[94, 110, 126]} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
