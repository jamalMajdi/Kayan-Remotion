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

export interface CompareSide {
  label: string;
  metric: string;
  points: string[];
  note?: string;
}

export interface SplitCompareProps {
  theme?: SceneTheme;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  wrong: CompareSide;
  right: CompareSide;
  dividerLabel?: string;
  captionClearance?: boolean;
}

/**
 * Template #2: SplitCompareScene
 * Wrong (#F43F5E) vs Right (#22C55E) with true Progressive Reveal:
 * frame & header enter first -> points appear one by one -> metric badge -> takeaway note.
 */
export const SplitCompareScene: React.FC<SplitCompareProps> = ({
  theme = "dark",
  stepBadge,
  stepLabel,
  title,
  subtext,
  wrong,
  right,
  dividerLabel = "VS",
  captionClearance = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isLight = theme === "light";

  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });

  const fWrong = Math.round(durationInFrames * 0.06);
  const fDiv = Math.round(durationInFrames * 0.42);
  const fRight = Math.round(durationInFrames * 0.48);

  const wrongSp = spring({
    frame: Math.max(0, frame - fWrong),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const divU = interpolate(frame, [fDiv, fDiv + Math.round(fps * 0.28)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const vsSp = spring({
    frame: Math.max(0, frame - (fDiv + Math.round(fps * 0.08))),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const rightSp = spring({
    frame: Math.max(0, frame - fRight),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const wrongDim = interpolate(
    frame,
    [fRight + Math.round(fps * 0.2), fRight + Math.round(fps * 0.5)],
    [1, 0.78],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const renderPanel = (
    side: CompareSide,
    kind: "wrong" | "right",
    startF: number,
    spanF: number,
    panelSp: number,
    extraOpacity: number
  ) => {
    const isWrong = kind === "wrong";
    const accent = isWrong ? KAYAN_COLORS.error : KAYAN_COLORS.success;
    const pts = side.points.slice(0, 4);
    const pointStep = Math.max(6, Math.round((spanF * 0.62) / Math.max(1, pts.length)));
    const fMetric = startF + Math.round(spanF * 0.62);
    const fNote = startF + Math.round(spanF * 0.78);
    const metricSp = spring({
      frame: Math.max(0, frame - fMetric),
      fps,
      config: KAYAN_SPRINGS.bouncy,
    });
    const noteOp = interpolate(frame, [fNote, fNote + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <div
        dir="rtl"
        className="flex w-full flex-col justify-between overflow-hidden rounded-[28px] px-8 py-6"
        style={{
          flex: 1,
          opacity:
            interpolate(frame, [startF, startF + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }) * extraOpacity,
          transform: `translate3d(${((1 - panelSp) * (isWrong ? 72 : -72)).toFixed(1)}px, 0, 0)`,
          background: isLight
            ? isWrong
              ? "linear-gradient(155deg, rgba(244,63,94,0.08) 0%, #FFFFFF 55%)"
              : "linear-gradient(155deg, rgba(34,197,94,0.09) 0%, #FFFFFF 55%)"
            : isWrong
              ? "linear-gradient(155deg, rgba(244,63,94,0.17) 0%, rgba(15,20,25,0.94) 55%)"
              : "linear-gradient(155deg, rgba(34,197,94,0.17) 0%, rgba(15,20,25,0.94) 55%)",
          border: `2px solid ${accent}BB`,
          boxShadow: isLight
            ? `0 18px 46px ${accent}1F`
            : `0 22px 62px ${accent}2B`,
        }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              className="inline-flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-2xl text-white"
              style={{
                background: accent,
                boxShadow: `0 0 24px ${accent}99`,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 30,
                fontWeight: 900,
              }}
            >
              {isWrong ? "✕" : "✓"}
            </span>
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 42,
                fontWeight: 900,
                color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
              }}
            >
              {side.label}
            </span>
          </div>

          <span
            dir="ltr"
            className="whitespace-nowrap rounded-full px-5 py-1.5"
            style={{
              opacity: interpolate(frame, [fMetric, fMetric + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${(0.68 + 0.32 * metricSp).toFixed(4)})`,
              background: `${accent}24`,
              border: `1.5px solid ${accent}`,
              color: isLight
                ? isWrong
                  ? "#BE123C"
                  : "#15803D"
                : isWrong
                  ? "#FDA4AF"
                  : "#86EFAC",
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            {side.metric}
          </span>
        </div>

        {/* Progressive Bullet Points */}
        <div className="my-3 flex flex-col gap-3">
          {pts.map((pt, i) => {
            const pStart = startF + 8 + i * pointStep;
            const pSp = spring({
              frame: Math.max(0, frame - pStart),
              fps,
              config: KAYAN_SPRINGS.snappy,
            });
            const pOp = interpolate(frame, [pStart, pStart + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                className="flex items-center gap-3.5 rounded-2xl px-5 py-2.5"
                style={{
                  opacity: pOp,
                  transform: `translate3d(${((1 - pSp) * (isWrong ? 32 : -32)).toFixed(1)}px, 0, 0)`,
                  background: isLight
                    ? "rgba(15, 23, 42, 0.04)"
                    : "rgba(255, 255, 255, 0.05)",
                }}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    background: accent,
                    boxShadow: `0 0 12px ${accent}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: KAYAN_FONTS.display,
                    fontSize: 34,
                    fontWeight: 700,
                    color: isLight
                      ? KAYAN_COLORS.lightInk
                      : "rgba(255,255,255,0.95)",
                    lineHeight: 1.35,
                  }}
                >
                  {pt}
                </span>
              </div>
            );
          })}
        </div>

        {/* Takeaway Note */}
        {side.note && (
          <div
            style={{
              opacity: noteOp,
              transform: `translate3d(0, ${((1 - noteOp) * 12).toFixed(1)}px, 0)`,
              fontFamily: KAYAN_FONTS.display,
              fontSize: 30,
              fontWeight: 700,
              color: isLight ? KAYAN_COLORS.lightMuted : KAYAN_COLORS.muted,
            }}
          >
            {side.note}
          </div>
        )}
      </div>
    );
  };

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.error}>
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingBottom: captionClearance ? 170 : 12,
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

        {/* Top/Bottom Progressive Comparison Arena */}
        <div className="mt-4 flex w-full flex-1 flex-col justify-between gap-4">
          {renderPanel(
            wrong,
            "wrong",
            fWrong,
            Math.max(24, fDiv - fWrong),
            wrongSp,
            wrongDim
          )}

          {/* Animated Laser Divider + VS Badge */}
          <div className="relative flex h-[54px] w-full items-center justify-center">
            <div
              className="absolute inset-x-0 h-1 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${KAYAN_COLORS.error} 0%, ${KAYAN_COLORS.purple} 50%, ${KAYAN_COLORS.success} 100%)`,
                boxShadow: "0 0 22px rgba(108,58,237,0.68)",
                opacity: divU,
                transform: `scaleX(${divU.toFixed(4)})`,
              }}
            />
            <div
              dir="ltr"
              className="relative z-10 flex h-[54px] w-[88px] items-center justify-center rounded-full"
              style={{
                background: isLight ? "#FFFFFF" : KAYAN_COLORS.dark,
                border: `2.5px solid ${KAYAN_COLORS.purpleHi}`,
                color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 28,
                fontWeight: 900,
                boxShadow: "0 0 28px rgba(108,58,237,0.58)",
                opacity: divU,
                transform: `scale(${(0.55 + 0.45 * vsSp).toFixed(4)})`,
              }}
            >
              {dividerLabel}
            </div>
          </div>

          {renderPanel(
            right,
            "right",
            fRight,
            Math.max(28, durationInFrames - fRight - 6),
            rightSp,
            1
          )}
        </div>
      </div>
    </SceneShell>
  );
};
