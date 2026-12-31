import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_BRAND, KAYAN_COLORS, KAYAN_SPRINGS } from "./tokens";

interface KayanLogoProps {
  size?: number;
  delayFrames?: number;
}

/**
 * Official KAYAN circular emblem matching kayan-studio's approved brand asset
 * with smooth twin orbital rings, radial brand aura, and periodic light sheen.
 */
export const KayanLogo: React.FC<KayanLogoProps> = ({
  size = 420,
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);
  const t = localFrame / fps;

  const enter = spring({
    frame: localFrame,
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const clipRadius = interpolate(localFrame, [0, 22], [0, 72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const breathe = 1 + Math.sin(t * 2.8) * 0.02;
  const glowPulse = 0.72 + Math.sin(t * 3.4) * 0.24;

  // Periodic specular sheen every 1.9s
  const sheenCycle = ((t - 0.35) % 1.9 + 1.9) % 1.9;
  const sheenU = t > 0.35 ? Math.min(1, Math.max(0, sheenCycle / 0.72)) : 0;
  const sheenOpacity = Math.sin(sheenU * Math.PI) * 0.78;
  const sheenX = (sheenU - 0.5) * 220;

  const outerRingSize = size * 1.38;
  const innerRingSize = size * 1.2;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: outerRingSize,
        height: outerRingSize,
      }}
    >
      {/* Ambient Brand Aura (multi-stop radial gradient — zero heavy blur pass) */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          inset: -64,
          background:
            "radial-gradient(circle, rgba(108,58,237,0.40) 0%, rgba(225,75,34,0.20) 38%, rgba(108,58,237,0.06) 60%, transparent 74%)",
          opacity: glowPulse * Math.min(1, localFrame / 14),
          transform: `scale(${0.92 + Math.sin(t * 2.6) * 0.06})`,
        }}
      />

      {/* Outer Orange Orbital Ring */}
      <svg
        width={outerRingSize}
        height={outerRingSize}
        viewBox="0 0 600 600"
        className="pointer-events-none absolute"
        style={{
          opacity: 0.72 * enter,
          transform: `rotate(${-t * 22}deg) scale(${0.86 + 0.14 * enter})`,
        }}
      >
        <defs>
          <linearGradient id="k-ring-o" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={KAYAN_COLORS.orangeHi} stopOpacity="0.95" />
            <stop offset="55%" stopColor={KAYAN_COLORS.orange} stopOpacity="0.22" />
            <stop offset="100%" stopColor={KAYAN_COLORS.purple} stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <circle
          cx="300"
          cy="300"
          r="282"
          fill="none"
          stroke="url(#k-ring-o)"
          strokeWidth="3.5"
          strokeDasharray="190 36 80 28"
          strokeLinecap="round"
        />
      </svg>

      {/* Inner Purple Orbital Ring */}
      <svg
        width={innerRingSize}
        height={innerRingSize}
        viewBox="0 0 520 520"
        className="pointer-events-none absolute"
        style={{
          opacity: 0.9 * enter,
          transform: `rotate(${t * 30}deg) scale(${0.84 + 0.16 * enter})`,
        }}
      >
        <defs>
          <linearGradient id="k-ring-p" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={KAYAN_COLORS.purpleHi} stopOpacity="1" />
            <stop offset="50%" stopColor={KAYAN_COLORS.purple} stopOpacity="0.35" />
            <stop offset="100%" stopColor={KAYAN_COLORS.orangeHi} stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <circle
          cx="260"
          cy="260"
          r="242"
          fill="none"
          stroke="url(#k-ring-p)"
          strokeWidth="5"
          strokeDasharray="240 44"
          strokeLinecap="round"
        />
      </svg>

      {/* Official Untouched Circular KAYAN Badge */}
      <div
        className="relative overflow-hidden rounded-full"
        style={{
          width: size,
          height: size,
          opacity: Math.min(1, localFrame / 10),
          transform: `scale(${(0.74 + 0.26 * enter) * breathe})`,
          clipPath: `circle(${clipRadius}% at 50% 50%)`,
          boxShadow:
            "0 34px 96px rgba(0,0,0,0.85), 0 0 0 2.5px rgba(255,255,255,0.18), 0 0 56px rgba(108,58,237,0.45)",
        }}
      >
        <Img
          src={staticFile(KAYAN_BRAND.badge)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
        {/* Specular Light Sheen Sweep */}
        <div
          className="pointer-events-none absolute"
          style={{
            inset: -40,
            background:
              "linear-gradient(110deg, transparent 36%, rgba(255,255,255,0.58) 50%, transparent 64%)",
            opacity: sheenOpacity,
            transform: `translate3d(${sheenX}%, 0, 0)`,
          }}
        />
      </div>
    </div>
  );
};
