import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KayanLogo } from "../brand/KayanLogo";
import {
  KAYAN_BRAND,
  KAYAN_COLORS,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
} from "../brand/tokens";

/**
 * Scene 3 (7.90 - 10.20s): Crisp dark brand outro with approved circular KAYAN badge,
 * KAYAN.DEV wordmark, "اكتب «خطة» الآن" CTA, and continuous alive finish through frame 612.
 */
export const SceneOutroDark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Impact micro-shake right at frame 8 (hit.wav)
  const hitDt = Math.max(0, (frame - 8) / fps);
  const hitEnv = frame >= 8 && hitDt < 0.42 ? Math.exp(-hitDt * 12) : 0;
  const shakeX = Math.sin(hitDt * 75) * 14 * hitEnv;
  const shakeY = Math.cos(hitDt * 62) * 10 * hitEnv;

  const camScale = interpolate(frame, [0, 145], [1.03, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const wordSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const ruleU = interpolate(frame, [20, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ctaSpring = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  const handleSpring = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: KAYAN_SPRINGS.smooth,
  });

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: KAYAN_COLORS.void,
        overflow: "hidden",
      }}
    >
      {/* Ambient Brand Glow */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          left: "50%",
          top: "38%",
          width: 960,
          height: 960,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(circle, rgba(108,58,237,0.34) 0%, rgba(225,75,34,0.18) 44%, transparent 72%)",
          filter: "blur(56px)",
          opacity: 0.85 + hitEnv * 0.25,
        }}
      />

      {/* Safe Zone Centered Stack */}
      <div
        className="flex flex-col items-center justify-center gap-7"
        style={{
          position: "absolute",
          top: 140,
          left: 90,
          width: 900,
          height: 1440,
          transform: `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
        }}
      >
        <KayanLogo size={408} delayFrames={6} />

        {/* KAYAN.DEV Domain Wordmark */}
        <div
          dir="ltr"
          className="flex items-center justify-center gap-5"
          style={{
            opacity: interpolate(frame, [14, 28], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - wordSpring) * 28).toFixed(1)}px, 0)`,
          }}
        >
          <span
            className="inline-block h-4 w-4 rounded-full"
            style={{
              background: KAYAN_COLORS.orange,
              boxShadow: `0 0 24px ${KAYAN_COLORS.orangeHi}`,
              transform: `scale(${(1 + Math.sin(t * 5.2) * 0.2).toFixed(3)})`,
            }}
          />
          <span
            style={{
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 64,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "#FFFFFF",
              textShadow:
                "0 0 38px rgba(108,58,237,0.68), 0 10px 28px rgba(0,0,0,0.85)",
            }}
          >
            {KAYAN_BRAND.domain}
          </span>
        </div>

        {/* Brand Gradient Divider */}
        <div
          className="h-1 rounded-full"
          style={{
            width: 440,
            background: `linear-gradient(90deg, transparent, ${KAYAN_COLORS.purple} 24%, ${KAYAN_COLORS.orange} 76%, transparent)`,
            boxShadow: "0 0 24px rgba(108,58,237,0.65)",
            opacity: ruleU * (0.85 + Math.sin(t * 4) * 0.15),
            transform: `scaleX(${ruleU.toFixed(4)})`,
          }}
        />

        {/* Primary Arabic CTA */}
        <div
          className="rounded-full px-12 py-4"
          style={{
            opacity: interpolate(frame, [26, 40], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            background: `linear-gradient(135deg, rgba(108,58,237,0.24) 0%, rgba(225,75,34,0.22) 100%)`,
            border: "2px solid rgba(157, 107, 255, 0.58)",
            boxShadow:
              "0 20px 56px rgba(108, 58, 237, 0.36), inset 0 1px 0 rgba(255,255,255,0.22)",
            transform: `scale(${((0.84 + 0.16 * ctaSpring) * (1 + Math.sin(t * 3.2) * 0.018)).toFixed(4)})`,
          }}
        >
          <span
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 64,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: "0 6px 24px rgba(0, 0, 0, 0.65)",
            }}
          >
            اكتب «خطة» الآن
          </span>
        </div>

        {/* Handle & Tagline */}
        <div
          className="flex items-center justify-center gap-5"
          style={{
            opacity: interpolate(frame, [38, 54], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - handleSpring) * 20).toFixed(1)}px, 0)`,
          }}
        >
          <span
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 40,
              fontWeight: 800,
              color: "rgba(255,255,255,0.88)",
            }}
          >
            استوديو كيان للحلول البرمجية
          </span>
          <span
            className="h-9 w-[3px] rounded-full"
            style={{
              background: `linear-gradient(180deg, ${KAYAN_COLORS.purple}, ${KAYAN_COLORS.orange})`,
            }}
          />
          <span
            dir="ltr"
            style={{
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 38,
              fontWeight: 800,
              color: KAYAN_COLORS.orangeHi,
              textShadow: "0 0 28px rgba(225,75,34,0.65)",
            }}
          >
            {KAYAN_BRAND.handle}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
