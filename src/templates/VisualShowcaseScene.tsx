import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";

export interface ShowcaseItem {
  label: string;
  tag: string;
  /** Path inside `public/` loaded via `staticFile(imagePath)`. Optional vector mockup fallback if omitted. */
  imagePath?: string;
  accent?: string;
}

export interface VisualShowcaseProps {
  theme?: SceneTheme;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  items: ShowcaseItem[];
  captionClearance?: boolean;
}

/**
 * Template #3: VisualShowcaseScene
 * Showcases 1–3 real screenshots/UI frames inside sleek browser windows
 * with gentle 3D perspective tilt, progressive spring pop-in, and sequential Spotlight.
 */
export const VisualShowcaseScene: React.FC<VisualShowcaseProps> = ({
  theme = "dark",
  stepBadge,
  stepLabel,
  title,
  subtext,
  items,
  captionClearance = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isLight = theme === "light";

  const cards = items.slice(0, 3);
  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });

  // Sequential Spotlight across the cards
  const spotStart = Math.round(durationInFrames * 0.34);
  const spotSpan = Math.max(
    18,
    Math.round((durationInFrames - spotStart - 10) / Math.max(1, cards.length))
  );

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.purpleHi}>
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingBottom: captionClearance ? 170 : 16,
          perspective: 1400,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2.5 text-center"
          style={{
            opacity: Math.min(1, frame / 10),
            transform: `translate3d(0, ${((1 - headSp) * -28).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill
            stepBadge={stepBadge}
            stepLabel={stepLabel}
            theme={theme}
          />
          <h2
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 80,
              fontWeight: 900,
              lineHeight: 1.18,
              color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            }}
          >
            {title}
          </h2>
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 38,
                fontWeight: 600,
                color: isLight ? KAYAN_COLORS.lightMuted : KAYAN_COLORS.muted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Showcase Cards Arena */}
        <div
          className="mt-5 flex w-full flex-1 flex-col items-center justify-center gap-6"
          style={{ transformStyle: "preserve-3d" }}
        >
          {cards.map((item, i) => {
            const enterF = Math.round(fps * (0.14 + i * 0.22));
            const sp = spring({
              frame: Math.max(0, frame - enterF),
              fps,
              config: KAYAN_SPRINGS.snappy,
            });
            const op = interpolate(frame, [enterF, enterF + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            const s0 = spotStart + i * spotSpan;
            const s1 = s0 + spotSpan;
            const isSpot =
              cards.length > 1 &&
              frame >= s0 &&
              (i === cards.length - 1 || frame < s1);
            const anySpot = cards.length > 1 && frame >= spotStart;

            const spotScale = isSpot ? 1.04 : anySpot ? 0.96 : 1.0;
            const spotOpacity = isSpot ? 1 : anySpot ? 0.66 : 1;
            const accent =
              item.accent ||
              (i === 0
                ? KAYAN_COLORS.purple
                : i === 1
                  ? KAYAN_COLORS.orange
                  : KAYAN_COLORS.info);

            const tiltY = (i % 2 === 0 ? -4 : 4) + Math.sin(t * 2.2 + i) * 1.8;
            const cardHeight =
              cards.length === 1 ? 660 : cards.length === 2 ? 430 : 286;

            return (
              <div
                key={i}
                className="relative flex w-full flex-col overflow-hidden rounded-[26px]"
                style={{
                  height: cardHeight,
                  opacity: op * spotOpacity,
                  background: isLight ? "#FFFFFF" : "rgba(15, 20, 25, 0.95)",
                  border: isSpot
                    ? `3px solid ${KAYAN_COLORS.orangeHi}`
                    : isLight
                      ? "2px solid rgba(15, 23, 42, 0.12)"
                      : "2px solid rgba(255, 255, 255, 0.16)",
                  boxShadow: isSpot
                    ? "0 30px 80px rgba(108,58,237,0.42), 0 0 36px rgba(225,75,34,0.34)"
                    : isLight
                      ? "0 20px 54px rgba(15, 23, 42, 0.12)"
                      : "0 24px 64px rgba(0, 0, 0, 0.72)",
                  transform: `translate3d(0, ${((1 - sp) * 60).toFixed(1)}px, 0) rotateY(${tiltY.toFixed(2)}deg) scale(${((0.86 + 0.14 * sp) * spotScale).toFixed(4)})`,
                }}
              >
                {/* Sleek Browser Chrome Bar */}
                <div
                  dir="rtl"
                  className="flex h-[54px] shrink-0 items-center justify-between px-5"
                  style={{
                    background: isLight
                      ? "#F1F5F9"
                      : "rgba(255, 255, 255, 0.05)",
                    borderBottom: isLight
                      ? "1px solid rgba(15, 23, 42, 0.08)"
                      : "1px solid rgba(255, 255, 255, 0.10)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 28,
                        fontWeight: 800,
                        color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full px-3.5 py-0.5"
                      style={{
                        background: `${accent}22`,
                        border: `1px solid ${accent}88`,
                        color: isLight ? accent : "#FFFFFF",
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 20,
                        fontWeight: 800,
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <div dir="ltr" className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 rounded-full bg-[#F43F5E]" />
                    <span className="h-3.5 w-3.5 rounded-full bg-[#F59E0B]" />
                    <span className="h-3.5 w-3.5 rounded-full bg-[#22C55E]" />
                  </div>
                </div>

                {/* Image / Device Viewport */}
                <div className="relative flex-1 overflow-hidden">
                  {item.imagePath ? (
                    <Img
                      src={staticFile(item.imagePath)}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <svg
                      viewBox="0 0 860 320"
                      className="h-full w-full"
                      preserveAspectRatio="xMidYMid meet"
                      style={{ background: isLight ? "#F8FAFC" : "#0B1018" }}
                    >
                      <rect
                        width="860"
                        height="320"
                        fill={isLight ? "#F8FAFC" : "#0B1018"}
                      />
                      <rect
                        x="36"
                        y="36"
                        width="270"
                        height="248"
                        rx="20"
                        fill={accent}
                        fillOpacity="0.18"
                        stroke={accent}
                        strokeWidth="2.5"
                      />
                      <rect
                        x="334"
                        y="36"
                        width="490"
                        height="108"
                        rx="18"
                        fill={
                          isLight
                            ? "rgba(15,23,42,0.06)"
                            : "rgba(255,255,255,0.06)"
                        }
                      />
                      <rect
                        x="334"
                        y="170"
                        width="490"
                        height="114"
                        rx="18"
                        fill={
                          isLight
                            ? "rgba(15,23,42,0.06)"
                            : "rgba(255,255,255,0.06)"
                        }
                      />
                      <text
                        x="171"
                        y="170"
                        textAnchor="middle"
                        fill={isLight ? KAYAN_COLORS.lightInk : "#FFFFFF"}
                        fontFamily={KAYAN_FONTS.mono}
                        fontSize="30"
                        fontWeight="800"
                      >
                        {item.tag}
                      </text>
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
