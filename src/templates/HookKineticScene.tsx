import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";

export interface HookKineticProps {
  theme?: SceneTheme;
  stepBadge?: string;
  stepLabel?: string;
  badgeText?: string;
  headline: string;
  accentWord?: string;
  subtext?: string;
  captionClearance?: boolean;
}

/**
 * Template #1: HookKineticScene
 * High-impact opening hook with layered 3D Arabic typography, animated specular sheen,
 * glowing accent pill, and snappy progressive reveal.
 */
export const HookKineticScene: React.FC<HookKineticProps> = ({
  theme = "dark",
  stepBadge,
  stepLabel,
  badgeText = "قاعدة هندسية ذهبية",
  headline,
  accentWord,
  subtext,
  captionClearance = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isLight = theme === "light";

  const badgeSpring = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const titleDelay = Math.round(fps * 0.12);
  const titleSpring = spring({
    frame: Math.max(0, frame - titleDelay),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  const accentDelay = Math.round(fps * 0.3);
  const accentSpring = spring({
    frame: Math.max(0, frame - accentDelay),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  const subDelay = Math.round(fps * 0.52);
  const subSpring = spring({
    frame: Math.max(0, frame - subDelay),
    fps,
    config: KAYAN_SPRINGS.smooth,
  });

  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Periodic specular sheen across the highlight pill
  const sheenCycle = ((t - 0.35) % 1.8 + 1.8) % 1.8;
  const sheenX = interpolate(sheenCycle, [0, 0.72], [-140, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lines = String(headline).split("\n");

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.purple}>
      <div
        className="flex w-full flex-col items-center justify-center gap-8 text-center"
        style={{
          paddingBottom: captionClearance ? 140 : 0,
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      >
        {stepBadge && (
          <div
            style={{
              opacity: Math.min(1, frame / 8),
              transform: `translate3d(0, ${((1 - badgeSpring) * -28).toFixed(1)}px, 0)`,
            }}
          >
            <StepBadgePill
              stepBadge={stepBadge}
              stepLabel={stepLabel}
              theme={theme}
            />
          </div>
        )}

        {/* Glowing Highlight Badge */}
        {badgeText && (
          <div
            className="relative inline-flex items-center gap-3 overflow-hidden rounded-full px-8 py-3"
            style={{
              opacity: Math.min(1, frame / 10),
              transform: `scale(${(0.84 + 0.16 * badgeSpring).toFixed(4)})`,
              background: isLight
                ? "#FFFFFF"
                : "linear-gradient(135deg, rgba(108,58,237,0.24) 0%, rgba(225,75,34,0.20) 100%)",
              border: isLight
                ? "2px solid rgba(108, 58, 237, 0.38)"
                : "2px solid rgba(157, 107, 255, 0.62)",
              boxShadow: isLight
                ? "0 14px 36px rgba(108, 58, 237, 0.14)"
                : "0 16px 44px rgba(108, 58, 237, 0.36)",
            }}
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full"
              style={{
                background: KAYAN_COLORS.orange,
                boxShadow: `0 0 16px ${KAYAN_COLORS.orangeHi}`,
              }}
            />
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 34,
                fontWeight: 900,
                color: isLight ? KAYAN_COLORS.purple : "#FFFFFF",
              }}
            >
              {badgeText}
            </span>
            <span
              className="pointer-events-none absolute inset-y-0 w-24"
              style={{
                background:
                  "linear-gradient(108deg, transparent, rgba(255,255,255,0.45), transparent)",
                transform: `translateX(${sheenX}%) skewX(-18deg)`,
              }}
            />
          </div>
        )}

        {/* Layered 3D Headline */}
        <h1
          className="m-0 flex flex-col items-center gap-3"
          style={{
            fontFamily: KAYAN_FONTS.display,
            fontSize: 106,
            fontWeight: 900,
            lineHeight: 1.32,
            color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            opacity: interpolate(frame, [titleDelay, titleDelay + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - titleSpring) * 48).toFixed(1)}px, 0) scale(${(0.9 + 0.1 * titleSpring).toFixed(4)})`,
            textShadow: isLight
              ? "0 3px 0 rgba(15,23,42,0.12), 0 14px 30px rgba(15,23,42,0.10)"
              : "0 2px 0 #312E81, 0 5px 0 #1E1B4B, 0 9px 0 #0F172A, 0 22px 54px rgba(0,0,0,0.85)",
          }}
        >
          {lines.map((ln, idx) => (
            <span key={idx}>{ln}</span>
          ))}
        </h1>

        {/* Optional High-Impact Accent Pill Word */}
        {accentWord && (
          <div
            className="relative overflow-hidden rounded-[26px] px-11 py-3.5 text-white"
            style={{
              opacity: interpolate(
                frame,
                [accentDelay, accentDelay + 10],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              ),
              transform: `scale(${((0.76 + 0.24 * accentSpring) * (1 + Math.sin(t * 3.4) * 0.015)).toFixed(4)})`,
              background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
              boxShadow:
                "0 24px 62px rgba(108, 58, 237, 0.45), 0 0 0 2px rgba(255,255,255,0.22)",
              fontFamily: KAYAN_FONTS.display,
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.24,
            }}
          >
            <span className="relative z-10">{accentWord}</span>
            <span
              className="pointer-events-none absolute inset-y-0 w-28"
              style={{
                background:
                  "linear-gradient(108deg, transparent, rgba(255,255,255,0.40), transparent)",
                transform: `translateX(${sheenX}%) skewX(-18deg)`,
              }}
            />
          </div>
        )}

        {/* Progressive Subtext */}
        {subtext && (
          <p
            className="m-0 max-w-[820px]"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1.44,
              color: isLight ? KAYAN_COLORS.lightMuted : KAYAN_COLORS.muted,
              opacity: interpolate(frame, [subDelay, subDelay + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${((1 - subSpring) * 24).toFixed(1)}px, 0)`,
            }}
          >
            {subtext}
          </p>
        )}
      </div>
    </SceneShell>
  );
};
