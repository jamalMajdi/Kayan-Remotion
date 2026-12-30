import React from "react";
import {
  Easing,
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

export interface StatBarItem {
  label: string;
  valueLabel: string;
  pct: number; // 0..100
  color?: string;
}

export interface StatChartProps {
  theme?: SceneTheme;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  fromValue?: number;
  toValue: number;
  prefix?: string;
  suffix?: string;
  metricLabel: string;
  bars: StatBarItem[];
  insight?: string;
  captionClearance?: boolean;
}

/**
 * Template #6: StatChartScene
 * Animated numeric counter + sequentially rising percentage bars with KAYAN glow
 * and a progressive final insight callout pill.
 */
export const StatChartScene: React.FC<StatChartProps> = ({
  theme = "dark",
  stepBadge,
  stepLabel,
  title,
  subtext,
  fromValue = 0,
  toValue,
  prefix = "+",
  suffix = "%",
  metricLabel,
  bars,
  insight,
  captionClearance = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isLight = theme === "light";

  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });

  const countStart = Math.round(durationInFrames * 0.1);
  const countEnd = Math.round(durationInFrames * 0.72);
  const countU = interpolate(frame, [countStart, countEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const currentNum = Math.round(fromValue + (toValue - fromValue) * countU);

  const heroSp = spring({
    frame: Math.max(0, frame - countStart),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const barItems = bars.slice(0, 4);
  const barStart = Math.round(durationInFrames * 0.18);
  const barStep = Math.max(
    8,
    Math.round((durationInFrames * 0.48) / Math.max(1, barItems.length))
  );

  const insStart = Math.round(durationInFrames * 0.74);
  const insSp = spring({
    frame: Math.max(0, frame - insStart),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.success}>
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{ paddingBottom: captionClearance ? 170 : 18 }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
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
              fontSize: 78,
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
                fontSize: 36,
                fontWeight: 600,
                color: isLight ? KAYAN_COLORS.lightMuted : KAYAN_COLORS.muted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Animated Hero Metric */}
        <div
          className="flex flex-col items-center gap-1"
          style={{
            opacity: interpolate(frame, [countStart, countStart + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `scale(${((0.8 + 0.2 * heroSp) * (1 + Math.sin(t * 3.4) * 0.015)).toFixed(4)})`,
          }}
        >
          <div
            dir="ltr"
            style={{
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 126,
              fontWeight: 900,
              lineHeight: 1.04,
              color: isLight ? KAYAN_COLORS.successDark : KAYAN_COLORS.success,
              textShadow: isLight
                ? "0 10px 28px rgba(22, 163, 74, 0.22)"
                : "0 0 50px rgba(34, 197, 94, 0.56), 0 12px 32px rgba(0,0,0,0.85)",
            }}
          >
            {prefix}
            {currentNum}
            {suffix}
          </div>
          <div
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 42,
              fontWeight: 800,
              color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            }}
          >
            {metricLabel}
          </div>
        </div>

        {/* Sequentially Rising Percentage Bars Box */}
        <div
          className="flex w-full items-end justify-around rounded-[32px] px-8 pb-8 pt-12"
          style={{
            height: 500,
            background: isLight ? "#FFFFFF" : "rgba(15, 20, 25, 0.88)",
            border: isLight
              ? "2px solid rgba(15, 23, 42, 0.12)"
              : "1.5px solid rgba(34, 197, 94, 0.42)",
            boxShadow: isLight
              ? "0 20px 56px rgba(15, 23, 42, 0.10)"
              : "0 26px 72px rgba(0, 0, 0, 0.72), inset 0 0 48px rgba(108,58,237,0.08)",
          }}
        >
          {barItems.map((b, i) => {
            const bStart = barStart + i * barStep;
            const bSp = spring({
              frame: Math.max(0, frame - bStart),
              fps,
              config: KAYAN_SPRINGS.snappy,
            });
            const barColor =
              b.color ||
              [
                KAYAN_COLORS.purple,
                KAYAN_COLORS.info,
                KAYAN_COLORS.orange,
                KAYAN_COLORS.success,
              ][i % 4];
            const barH = Math.max(36, Math.round((b.pct / 100) * 320 * bSp));
            const valOp = interpolate(frame, [bStart + 8, bStart + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={i}
                className="flex h-full flex-col items-center justify-end gap-3"
                style={{ width: Math.floor(760 / barItems.length) }}
              >
                <span
                  dir="ltr"
                  style={{
                    opacity: valOp,
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 30,
                    fontWeight: 900,
                    color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
                  }}
                >
                  {b.valueLabel}
                </span>
                <div
                  className="w-[120px] rounded-t-[20px]"
                  style={{
                    height: barH,
                    background: `linear-gradient(180deg, ${barColor} 0%, ${barColor}88 100%)`,
                    boxShadow: `0 0 32px ${barColor}66`,
                  }}
                />
                <span
                  className="whitespace-nowrap text-center"
                  style={{
                    fontFamily: KAYAN_FONTS.display,
                    fontSize: 28,
                    fontWeight: 800,
                    color: isLight
                      ? KAYAN_COLORS.lightMuted
                      : KAYAN_COLORS.muted,
                  }}
                >
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progressive Final Insight Pill */}
        {insight && (
          <div
            className="inline-flex items-center gap-4 rounded-full px-9 py-4"
            style={{
              opacity: interpolate(frame, [insStart, insStart + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${((1 - insSp) * 26).toFixed(1)}px, 0)`,
              background: isLight ? "#FFFFFF" : "rgba(15, 20, 25, 0.92)",
              border: `2px solid ${KAYAN_COLORS.purple}88`,
              boxShadow: isLight
                ? "0 14px 36px rgba(15, 23, 42, 0.10)"
                : "0 18px 46px rgba(0, 0, 0, 0.68)",
              fontFamily: KAYAN_FONTS.display,
              fontSize: 38,
              fontWeight: 800,
              color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            }}
          >
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{
                background: KAYAN_COLORS.success,
                boxShadow: `0 0 18px ${KAYAN_COLORS.success}`,
              }}
            />
            <span>{insight}</span>
          </div>
        )}
      </div>
    </SceneShell>
  );
};
