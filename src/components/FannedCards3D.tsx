import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";

export interface FannedCardItem {
  num: string;
  title: string;
  sub: string;
  icon: "budget" | "mvp" | "timeline";
  accent: string;
  fillPct: number;
}

interface FannedCards3DProps {
  cards: [FannedCardItem, FannedCardItem, FannedCardItem];
  startFrames?: [number, number, number];
}

const CardIcon: React.FC<{ kind: FannedCardItem["icon"] }> = ({ kind }) => {
  if (kind === "budget") {
    return (
      <svg
        viewBox="0 0 36 36"
        width={38}
        height={38}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="8" width="28" height="20" rx="5" />
        <circle cx="18" cy="18" r="4.5" />
        <path d="M9 14h0M27 22h0" />
      </svg>
    );
  }
  if (kind === "timeline") {
    return (
      <svg
        viewBox="0 0 36 36"
        width={38}
        height={38}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="7" width="26" height="24" rx="5" />
        <path d="M12 4v6M24 4v6M5 15h26" />
        <path d="M12 22l4 4 8-7" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 36 36"
      width={38}
      height={38}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="18 4 32 11 18 18 4 11 18 4" />
      <polyline points="4 18 18 25 32 18" />
      <polyline points="4 25 18 32 32 25" />
    </svg>
  );
};

/**
 * 3 Equal-Height Glassmorphic 3D Fanned Cards with rim lighting, animated sheen,
 * deep shadows, sequential spring pop-in, and continuous gentle 3D sway.
 */
export const FannedCards3D: React.FC<FannedCards3DProps> = ({
  cards,
  startFrames = [94, 110, 126],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Fan geometry: identical card dimensions (294 x 448), spread so all 3 titles are 100% readable
  const fanPos = [
    { tx: 294, ty: 54, tz: -32, rz: 10, ry: -14, zIndex: 9 },
    { tx: 0, ty: -24, tz: 70, rz: 0, ry: 0, zIndex: 16 },
    { tx: -294, ty: 54, tz: -32, rz: -10, ry: 14, zIndex: 9 },
  ];

  const glowIn = interpolate(
    frame,
    [startFrames[0] - 8, startFrames[0] + 28],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      className="relative flex w-full items-center justify-center"
      style={{
        height: 680,
        perspective: 1500,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Dual KAYAN Ambient Backlight */}
      <div
        className="pointer-events-none absolute rounded-full"
        style={{
          width: 820,
          height: 520,
          background:
            "radial-gradient(ellipse at 35% 45%, rgba(108,58,237,0.50) 0%, rgba(225,75,34,0.32) 48%, transparent 74%)",
          filter: "blur(52px)",
          opacity: glowIn * (0.85 + Math.sin(t * 3.2) * 0.15),
          transform: `scale(${0.76 + 0.24 * glowIn})`,
        }}
      />

      {cards.map((card, i) => {
        const fStart = startFrames[i];
        const localF = Math.max(0, frame - fStart);
        const dt = localF / fps;

        const sp = spring({
          frame: localF,
          fps,
          config: KAYAN_SPRINGS.snappy,
        });

        const opacity = interpolate(frame, [fStart, fStart + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const pos = fanPos[i];
        const floatY = Math.sin(dt * 2.8 + i * 1.6) * 7.5 * opacity;
        const swayY = Math.sin(dt * 2.2 + i * 1.2) * 3.2 * opacity;
        const swayZ = Math.cos(dt * 2.0 + i * 1.5) * 1.3 * opacity;

        const tx = interpolate(sp, [0, 1], [0, pos.tx]);
        const ty = interpolate(sp, [0, 1], [320, pos.ty]) + floatY;
        const tz = interpolate(sp, [0, 1], [-170, pos.tz]);
        const rz = interpolate(sp, [0, 1], [0, pos.rz]) + swayZ;
        const ry = interpolate(sp, [0, 1], [0, pos.ry]) + swayY;
        const rx = interpolate(Math.min(1, sp), [0, 1], [26, 2]);
        const sc = interpolate(sp, [0, 1], [0.42, 1]);

        const isCenter = i === 1;
        const iconBg = isCenter
          ? `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`
          : `linear-gradient(135deg, ${card.accent} 0%, #4C1D95 100%)`;

        // Smooth periodic glass sheen gliding across each card
        const sheenCycle = ((dt - 0.18) % 2.4 + 2.4) % 2.4;
        const sheenX = interpolate(sheenCycle, [0, 0.85], [-160, 220], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={card.num}
            dir="rtl"
            className="absolute flex flex-col justify-between overflow-hidden rounded-[30px]"
            style={{
              width: 294,
              height: 448,
              padding: "24px 22px",
              zIndex: pos.zIndex,
              opacity,
              backfaceVisibility: "hidden",
              background: isCenter
                ? "linear-gradient(155deg, rgba(48, 28, 92, 0.94) 0%, rgba(14, 18, 30, 0.98) 68%)"
                : "linear-gradient(155deg, rgba(26, 33, 52, 0.92) 0%, rgba(11, 15, 24, 0.97) 100%)",
              border: isCenter
                ? "2px solid rgba(255, 120, 56, 0.82)"
                : `2px solid ${card.accent}99`,
              boxShadow: isCenter
                ? "0 44px 108px rgba(108, 58, 237, 0.46), 0 0 0 1px rgba(225, 75, 34, 0.42), inset 0 1.5px 0 rgba(255, 255, 255, 0.36)"
                : "0 34px 86px rgba(0, 0, 0, 0.80), inset 0 1.5px 0 rgba(255, 255, 255, 0.24)",
              transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`,
            }}
          >
            {/* Top Rim Light Accent */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${isCenter ? KAYAN_COLORS.orangeHi : card.accent}, transparent)`,
                opacity: 0.95,
              }}
            />

            {/* Moving Glass Specular Sheen */}
            <div
              className="pointer-events-none absolute inset-y-0 w-24"
              style={{
                background:
                  "linear-gradient(108deg, transparent, rgba(255,255,255,0.16), transparent)",
                transform: `translateX(${sheenX}%) skewX(-18deg)`,
              }}
            />

            {/* Card Header Row */}
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div
                className="flex items-center justify-center rounded-[20px]"
                style={{
                  width: 68,
                  height: 68,
                  background: iconBg,
                  boxShadow: "0 12px 28px rgba(0, 0, 0, 0.44)",
                }}
              >
                <CardIcon kind={card.icon} />
              </div>
              <span
                dir="ltr"
                className="rounded-full px-3.5 py-1.5 text-white/90"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 21,
                  fontWeight: 800,
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                }}
              >
                {card.num}
              </span>
            </div>

            {/* Card Title & Subtitle */}
            <div className="relative z-10 flex flex-col gap-2.5 text-right">
              <h3
                className="m-0 text-white"
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 36,
                  fontWeight: 900,
                  lineHeight: 1.24,
                }}
              >
                {card.title}
              </h3>
              <p
                className="m-0 text-slate-300"
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 22,
                  fontWeight: 600,
                  lineHeight: 1.44,
                }}
              >
                {card.sub}
              </p>
            </div>

            {/* Decorative UI Progress Bars */}
            <div
              className="relative z-10 flex flex-col gap-2.5 pt-3"
              style={{ borderTop: "1px solid rgba(255, 255, 255, 0.10)" }}
            >
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${card.fillPct}%`,
                    background: iconBg,
                  }}
                />
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full opacity-55"
                  style={{
                    width: `${Math.max(42, card.fillPct - 24)}%`,
                    background: iconBg,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
