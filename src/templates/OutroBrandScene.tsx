import React from "react";
import {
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
import { SceneShell, type SceneTheme } from "../components/SceneShell";

export interface OutroBrandProps {
  theme?: SceneTheme;
  domain?: string;
  tagline?: string;
  ctaText?: string;
  subtext?: string;
  handle?: string;
  captionClearance?: boolean;
  topClearancePx?: number;
  logoSize?: number;
}

/**
 * Template #7: OutroBrandScene
 * Production Lock Outro (recommended 5s–7s max for long-form, 2s–3s for reels)
 * featuring official circular KayanLogo, KAYAN.DEV wordmark, customizable CTA,
 * and continuous living polish through the final settling tail (0.8s–1.0s).
 */
export const OutroBrandScene: React.FC<OutroBrandProps> = ({
  theme = "dark",
  domain = KAYAN_BRAND.domain,
  tagline = "نبني المستقبل بالكود",
  ctaText = "تابعوا استوديو كيان",
  subtext = "فريق برمجي عربي — هندسة ومحتوى تقني",
  handle = KAYAN_BRAND.handle,
  captionClearance = false,
  topClearancePx = 0,
  logoSize = 390,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isLight = theme === "light";

  const camScale = interpolate(frame, [0, durationInFrames], [1.03, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fDomain = Math.round(fps * 0.2);
  const fRule = Math.round(fps * 0.32);
  const fTag = Math.round(fps * 0.44);
  const fCta = Math.round(fps * 0.62);

  const wordSp = spring({
    frame: Math.max(0, frame - fDomain),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const ruleU = interpolate(frame, [fRule, fRule + Math.round(fps * 0.35)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tagSp = spring({
    frame: Math.max(0, frame - fTag),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const ctaSp = spring({
    frame: Math.max(0, frame - fCta),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.purple}>
      <div
        className="flex flex-col items-center justify-center gap-6 text-center"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 140 : 0,
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      >
        <KayanLogo size={logoSize} delayFrames={2} />

        {/* KAYAN.DEV Domain */}
        <div
          dir="ltr"
          className="flex items-center justify-center gap-4"
          style={{
            opacity: interpolate(frame, [fDomain, fDomain + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - wordSp) * 26).toFixed(1)}px, 0)`,
          }}
        >
          <span
            className="h-4 w-4 rounded-full"
            style={{
              background: KAYAN_COLORS.orange,
              boxShadow: `0 0 22px ${KAYAN_COLORS.orangeHi}`,
              transform: `scale(${(1 + Math.sin(t * 5) * 0.2).toFixed(3)})`,
            }}
          />
          <span
            style={{
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 60,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
              textShadow: isLight
                ? "none"
                : "0 0 36px rgba(108,58,237,0.65), 0 10px 28px rgba(0,0,0,0.85)",
            }}
          >
            {domain}
          </span>
        </div>

        {/* Gradient Rule */}
        <div
          className="h-1 rounded-full"
          style={{
            width: 420,
            background: `linear-gradient(90deg, transparent, ${KAYAN_COLORS.purple} 26%, ${KAYAN_COLORS.orange} 74%, transparent)`,
            opacity: ruleU,
            transform: `scaleX(${ruleU.toFixed(4)})`,
          }}
        />

        {/* Tagline & Subtext */}
        <h2
          className="m-0"
          style={{
            fontFamily: KAYAN_FONTS.display,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.22,
            color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            opacity: interpolate(frame, [fTag, fTag + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - tagSp) * 32).toFixed(1)}px, 0)`,
          }}
        >
          {tagline}
        </h2>

        {subtext && (
          <p
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 38,
              fontWeight: 700,
              color: isLight
                ? KAYAN_COLORS.lightMuted
                : "rgba(255,255,255,0.82)",
              opacity: interpolate(frame, [fTag + 6, fTag + 16], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            {subtext}
          </p>
        )}

        {/* Customizable CTA + Handle Pill */}
        <div
          className="mt-2 flex items-center justify-center gap-5 rounded-full px-10 py-4"
          style={{
            opacity: interpolate(frame, [fCta, fCta + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `scale(${((0.86 + 0.14 * ctaSp) * (1 + Math.sin(t * 3.0) * 0.015)).toFixed(4)})`,
            background: isLight
              ? "#FFFFFF"
              : "linear-gradient(135deg, rgba(108,58,237,0.22) 0%, rgba(225,75,34,0.20) 100%)",
            border: isLight
              ? "2px solid rgba(108, 58, 237, 0.36)"
              : "2px solid rgba(157, 107, 255, 0.56)",
            boxShadow: isLight
              ? "0 16px 40px rgba(15, 23, 42, 0.10)"
              : "0 18px 48px rgba(108, 58, 237, 0.34)",
          }}
        >
          <span
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 44,
              fontWeight: 900,
              color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            }}
          >
            {ctaText}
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
              fontSize: 40,
              fontWeight: 800,
              color: isLight ? KAYAN_COLORS.orange : KAYAN_COLORS.orangeHi,
            }}
          >
            {handle}
          </span>
        </div>
      </div>
    </SceneShell>
  );
};
