import React from "react";
import { CheckCircle2, TrendingUp } from "lucide-react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_COLORS,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
  MOTION_EASING,
  resolveKineticPacing,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";
import {
  AnimatedIcon,
  MaskedText,
  StudioSurface,
} from "../components/cinema";

export interface StatBarItem {
  label: string;
  valueLabel: string;
  pct: number; // 0..100
  color?: string;
}

export interface StatChartProps {
  theme?: SceneTheme;
  mood?: VisualMood;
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
  /** Optional top clearance in px when top captions are active */
  topClearancePx?: number;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * Template #6 (v2.1 Visual Excellence): StatChartScene
 * Upgraded from legacy v1.0 to full Cinema v2.1:
 * - MaskedText header + StudioSurface hero KPI banner with AnimatedIcon (TrendingUp).
 * - Compact StudioSurface chart canvas with crisp horizontal reference gridlines
 *   (25% / 50% / 75% / 100%) and capsule-capped gradient bars (zero barren void).
 * - Calibrated timing settling by ~62% for a calm reading hold on data & insight.
 */
export const StatChartScene: React.FC<StatChartProps> = ({
  theme = "dark",
  mood,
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
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isLight = theme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const pacing = resolveKineticPacing(fps);

  const headSp = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const countStart = Math.max(3, Math.round(durationInFrames * 0.08));
  const countEnd = Math.round(durationInFrames * 0.56);
  const countU = interpolate(frame, [countStart, countEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASING.expoOut,
  });
  const currentNum = Math.round(fromValue + (toValue - fromValue) * countU);

  const barItems = bars.slice(0, 4);
  const barStart = Math.round(durationInFrames * 0.14);
  const barStep = Math.max(
    5,
    Math.round((durationInFrames * 0.36) / Math.max(1, barItems.length))
  );

  const insStart = Math.round(durationInFrames * 0.58);
  const insSp = spring({
    frame: Math.max(0, frame - insStart),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  const resolvedMood: VisualMood =
    mood ?? (isLight ? "premium-light" : "cinematic-dark");

  const maxBarPx = 235;

  return (
    <SceneShell
      theme={theme}
      mood={resolvedMood}
      accentHex={COLOR_PHILOSOPHY.accent.success}
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 16,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={{
            opacity: Math.min(1, frame / Math.max(4, pacing.fastEntrance)),
            transform: `translate3d(0, ${((1 - headSp) * -16).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill
            stepBadge={stepBadge}
            stepLabel={stepLabel}
            theme={theme}
          />
          <MaskedText
            as="h2"
            text={title}
            theme={theme}
            fontSize={68}
            fontWeight={900}
            lineHeight={1.2}
            delayFrames={2}
            durationFrames={pacing.fastEntrance}
          />
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 33,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Center Metric + Chart Stack */}
        <div className="my-3 flex w-full flex-1 flex-col items-center justify-center gap-4">
          {/* Elevated Hero KPI Banner */}
          <StudioSurface
            theme={theme}
            accent="success"
            animateEntrance
            delayFrames={countStart}
            durationFrames={pacing.fastEntrance}
            padding="20px 28px"
            sheen
            style={{ width: "100%" }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <AnimatedIcon
                  icon={TrendingUp}
                  tone="success"
                  theme={theme}
                  size={34}
                  capsule
                  glow
                  startFrame={countStart}
                />
                <div className="flex flex-col text-right">
                  <span
                    style={{
                      fontFamily: KAYAN_FONTS.display,
                      fontSize: 34,
                      fontWeight: 900,
                      color: neutral.ink,
                      lineHeight: 1.25,
                    }}
                  >
                    {metricLabel}
                  </span>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: KAYAN_FONTS.mono,
                      fontSize: 18,
                      fontWeight: 700,
                      color: neutral.inkMuted,
                      textAlign: "right",
                    }}
                  >
                    VERIFIED BENCHMARK
                  </span>
                </div>
              </div>

              <div
                dir="ltr"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 82,
                  fontWeight: 900,
                  lineHeight: 1.0,
                  color: isLight
                    ? KAYAN_COLORS.successDark
                    : KAYAN_COLORS.success,
                  textShadow: isLight
                    ? "0 6px 18px rgba(22, 163, 74, 0.16)"
                    : "0 0 34px rgba(34, 197, 94, 0.42)",
                }}
              >
                {prefix}
                {currentNum}
                {suffix}
              </div>
            </div>
          </StudioSurface>

          {/* Structured Data Storytelling Bar Chart inside StudioSurface */}
          <StudioSurface
            theme={theme}
            accent="none"
            animateEntrance
            delayFrames={barStart}
            durationFrames={pacing.fastEntrance}
            padding="26px 26px 22px 26px"
            sheen={false}
            style={{ width: "100%" }}
          >
            <div className="relative flex w-full flex-col" style={{ height: 340 }}>
              {/* Subtle Horizontal Reference Gridlines (25% / 50% / 75% / 100%) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-4 bottom-12 flex flex-col justify-between"
              >
                {[100, 75, 50, 25].map((tick) => (
                  <div key={tick} className="flex items-center gap-2.5">
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 14,
                        fontWeight: 700,
                        color: neutral.inkMuted,
                        opacity: 0.65,
                        width: 42,
                        textAlign: "left",
                      }}
                    >
                      {tick}%
                    </span>
                    <div
                      className="flex-1"
                      style={{
                        height: 1,
                        borderTop: `1px dashed ${neutral.divider}`,
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Sequentially Rising Bars */}
              <div className="relative z-10 flex h-full w-full items-end justify-around pl-10">
                {barItems.map((b, i) => {
                  const bStart = barStart + i * barStep;
                  const bSp = spring({
                    frame: Math.max(0, frame - bStart),
                    fps,
                    config: KAYAN_SPRINGS.cinemaTight,
                    durationInFrames: Math.max(10, pacing.fastEntrance),
                  });
                  const barColor =
                    b.color ||
                    [
                      KAYAN_COLORS.purple,
                      KAYAN_COLORS.info,
                      KAYAN_COLORS.orange,
                      KAYAN_COLORS.success,
                    ][i % 4];
                  const barH = Math.max(
                    24,
                    Math.round((Math.min(100, b.pct) / 100) * maxBarPx * bSp)
                  );
                  const valOp = interpolate(
                    frame,
                    [bStart + 4, bStart + 10],
                    [0, 1],
                    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                  );
                  const isBest = i === barItems.length - 1;

                  return (
                    <div
                      key={i}
                      className="flex h-full flex-col items-center justify-end gap-2.5"
                      style={{ width: Math.floor(680 / barItems.length) }}
                    >
                      <span
                        dir="ltr"
                        className="rounded-full px-3 py-0.5"
                        style={{
                          opacity: valOp,
                          background: isBest ? `${barColor}22` : "transparent",
                          border: isBest ? `1px solid ${barColor}88` : "none",
                          fontFamily: KAYAN_FONTS.mono,
                          fontSize: 24,
                          fontWeight: 900,
                          color: isBest
                            ? isLight
                              ? KAYAN_COLORS.successDark
                              : "#86EFAC"
                            : neutral.ink,
                        }}
                      >
                        {b.valueLabel}
                      </span>

                      <div
                        className="relative w-[108px] overflow-hidden rounded-t-[18px]"
                        style={{
                          height: barH,
                          background: `linear-gradient(180deg, ${barColor} 0%, ${barColor}66 100%)`,
                          boxShadow: isBest
                            ? `0 0 28px ${barColor}55`
                            : `0 6px 18px ${barColor}28`,
                        }}
                      >
                        <div
                          className="absolute inset-x-0 top-0 h-[3px]"
                          style={{ background: "rgba(255,255,255,0.55)" }}
                        />
                      </div>

                      <span
                        className="whitespace-nowrap text-center"
                        style={{
                          fontFamily: KAYAN_FONTS.display,
                          fontSize: 25,
                          fontWeight: 800,
                          color: isBest ? neutral.ink : neutral.inkMuted,
                        }}
                      >
                        {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </StudioSurface>
        </div>

        {/* Progressive Final Insight Pill */}
        {insight && (
          <div
            className="inline-flex items-center gap-3 rounded-full px-7 py-3"
            style={{
              opacity: interpolate(frame, [insStart, insStart + 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${((1 - insSp) * 16).toFixed(1)}px, 0)`,
              background: isLight
                ? COLOR_PHILOSOPHY.neutral.light.surfaceElevated
                : COLOR_PHILOSOPHY.neutral.dark.surfaceElevated,
              border: `1.5px solid ${KAYAN_COLORS.purple}66`,
              fontFamily: KAYAN_FONTS.display,
              fontSize: 31,
              fontWeight: 800,
              color: neutral.ink,
            }}
          >
            <AnimatedIcon
              icon={CheckCircle2}
              tone="success"
              theme={theme}
              size={22}
              capsule={false}
              glow={false}
              pulse={false}
              sheen={false}
              startFrame={insStart}
            />
            <span>{insight}</span>
          </div>
        )}
      </div>
    </SceneShell>
  );
};
