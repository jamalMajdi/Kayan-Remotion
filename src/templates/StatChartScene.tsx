import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  Activity,
  CheckCircle2,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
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
  type CinemaTone,
  type CreativeDirectionName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { getCreativeDirection, resolveCreativeVariation } from "../brand/presets";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";
import {
  AnimatedIcon,
  MaskedText,
  StudioSurface,
  computeBeatMotion,
} from "../components/cinema";

export type StatChartVariant = "bars" | "line" | "kpi-grid";
export type StatNumberFormat = "integer" | "decimal" | "compact";

export interface StatBarItem {
  label: string;
  valueLabel: string;
  pct: number; // 0..100
  color?: string;
}

export interface StatLinePoint {
  label: string;
  /** Numeric value on 0..100 normalized scale (or auto-scaled from min/max) */
  value: number;
  valueLabel?: string;
  highlight?: boolean;
}

export interface StatKpiCard {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta?: string;
  tone?: CinemaTone;
  icon?: LucideIcon;
  format?: StatNumberFormat;
}

export interface StatChartProps {
  theme?: SceneTheme;
  /** Unified v3.0 Creative Direction */
  direction?: CreativeDirectionName;
  /** Deterministic variation seed */
  variationSeed?: string;
  mood?: VisualMood;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  /** Chart storytelling mode (default "bars" for 100% backward compatibility) */
  variant?: StatChartVariant;
  fromValue?: number;
  toValue: number;
  prefix?: string;
  suffix?: string;
  /** Deterministic counter format ("integer" | "decimal" | "compact") */
  format?: StatNumberFormat;
  decimals?: number;
  metricLabel: string;
  /** Optional timeline or comparison subtitle inside the hero KPI banner */
  comparisonSubtitle?: string;
  /** Optional callout annotation pointing to the highlighted key data point */
  highlightNote?: string;
  bars?: StatBarItem[];
  /** Data series for `variant="line"` (drawn live via `@remotion/paths` `evolvePath`) */
  linePoints?: StatLinePoint[];
  /** KPI cards for `variant="kpi-grid"` */
  kpiCards?: StatKpiCard[];
  insight?: string;
  captionClearance?: boolean;
  /** Optional top clearance in px when top captions are active */
  topClearancePx?: number;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

function formatCounter(
  raw: number,
  format: StatNumberFormat = "integer",
  decimals: number = 1
): string {
  if (format === "decimal") {
    return raw.toFixed(decimals);
  }
  if (format === "compact") {
    const abs = Math.abs(raw);
    if (abs >= 1_000_000) return `${(raw / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${(raw / 1_000).toFixed(1)}K`;
    return String(Math.round(raw));
  }
  return String(Math.round(raw));
}

/**
 * Template #6 (v3.0 Extended Data Storytelling): StatChartScene
 * - 100% backward compatible with v2.1 bar-chart callers.
 * - Supports `variant="bars" | "line" | "kpi-grid"`, `@remotion/paths` SVG line path
 *   reveal, deterministic formatted counters, key-point callout annotations, and P4 directions.
 */
export const StatChartScene: React.FC<StatChartProps> = ({
  theme,
  direction,
  variationSeed,
  mood,
  stepBadge,
  stepLabel,
  title,
  subtext,
  variant = "bars",
  fromValue = 0,
  toValue,
  prefix = "+",
  suffix = "%",
  format = "integer",
  decimals = 1,
  metricLabel,
  comparisonSubtitle = "VERIFIED BENCHMARK",
  highlightNote,
  bars = [],
  linePoints,
  kpiCards,
  insight,
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const dirPreset = direction ? getCreativeDirection(direction) : null;
  const effectiveTheme: SceneTheme = theme ?? dirPreset?.baseTheme ?? "dark";
  const isLight = effectiveTheme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[effectiveTheme];
  const pacing = resolveKineticPacing(fps);
  const variation = direction
    ? resolveCreativeVariation(direction, variationSeed ?? "stat")
    : null;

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
  const currentNum = formatCounter(
    fromValue + (toValue - fromValue) * countU,
    format,
    decimals
  );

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
    mood ?? direction ?? (isLight ? "premium-light" : "cinematic-dark");

  const maxBarPx = 235;
  const accentStroke = variation?.accentHex ?? KAYAN_COLORS.purpleHi;

  // Derived SVG coordinates for variant="line"
  const series: StatLinePoint[] =
    linePoints && linePoints.length >= 2
      ? linePoints.slice(0, 6)
      : barItems.length >= 2
        ? barItems.map((b, idx) => ({
            label: b.label,
            value: b.pct,
            valueLabel: b.valueLabel,
            highlight: idx === barItems.length - 1,
          }))
        : [
            { label: "Q1", value: 24, valueLabel: "24%" },
            { label: "Q2", value: 46, valueLabel: "46%" },
            { label: "Q3", value: 71, valueLabel: "71%" },
            { label: "Q4", value: 94, valueLabel: "94%", highlight: true },
          ];

  const svgW = 730;
  const svgH = 260;
  const padL = 44;
  const padR = 36;
  const padT = 32;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const vals = series.map((pt) => pt.value);
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(100, ...vals);
  const valSpan = Math.max(1, maxVal - minVal);

  const coords = series.map((pt, idx) => {
    const x =
      padL + (plotW * idx) / Math.max(1, series.length - 1);
    const y = padT + plotH - ((pt.value - minVal) / valSpan) * plotH;
    return { ...pt, x, y };
  });

  const linePathD = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");
  const areaPathD = `${linePathD} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const lineProgress = interpolate(
    frame,
    [barStart, Math.round(durationInFrames * 0.56)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const evolvedLine = evolvePath(lineProgress, linePathD);
  const highlightedIdx = Math.max(
    0,
    coords.findIndex((c) => c.highlight) >= 0
      ? coords.findIndex((c) => c.highlight)
      : coords.length - 1
  );
  const highlightPt = coords[highlightedIdx];

  const resolvedKpis: StatKpiCard[] =
    kpiCards && kpiCards.length > 0
      ? kpiCards.slice(0, 4)
      : [
          {
            label: "سرعة التنفيذ",
            value: 3.4,
            suffix: "x",
            delta: "+240%",
            tone: "success",
            format: "decimal",
          },
          {
            label: "استقرار الخدمة",
            value: 99.9,
            suffix: "%",
            delta: "SLA",
            tone: "brand",
            format: "decimal",
          },
          {
            label: "انخفاض الأخطاء",
            value: 82,
            prefix: "-",
            suffix: "%",
            delta: "QA",
            tone: "success",
          },
          {
            label: "وقت الإطلاق",
            value: 14,
            suffix: "d",
            delta: "LIVE",
            tone: "neutral",
          },
        ];

  return (
    <SceneShell
      theme={effectiveTheme}
      direction={direction}
      variationSeed={variationSeed}
      mood={resolvedMood}
      accentHex={variation?.accentHex ?? COLOR_PHILOSOPHY.accent.success}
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
            theme={effectiveTheme}
          />
          <MaskedText
            as="h2"
            text={title}
            theme={effectiveTheme}
            fontSize={66}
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
                fontSize: 31,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Center Metric + Chart/KPI Stack */}
        <div className="my-3 flex w-full flex-1 flex-col items-center justify-center gap-4">
          {/* Elevated Hero KPI Banner */}
          <StudioSurface
            theme={effectiveTheme}
            accent="success"
            animateEntrance
            delayFrames={countStart}
            durationFrames={pacing.fastEntrance}
            padding="20px 26px"
            sheen
            style={{ width: "100%" }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <AnimatedIcon
                  icon={TrendingUp}
                  tone="success"
                  theme={effectiveTheme}
                  size={34}
                  capsule
                  glow
                  startFrame={countStart}
                />
                <div className="flex flex-col text-right">
                  <span
                    style={{
                      fontFamily: KAYAN_FONTS.display,
                      fontSize: 33,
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
                      fontSize: 17,
                      fontWeight: 700,
                      color: neutral.inkMuted,
                      textAlign: "right",
                    }}
                  >
                    {comparisonSubtitle}
                  </span>
                </div>
              </div>

              <div
                dir="ltr"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 78,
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

          {/* Variant 1: Line Chart (`@remotion/paths` evolvePath) */}
          {variant === "line" && (
            <StudioSurface
              theme={effectiveTheme}
              accent="none"
              animateEntrance
              delayFrames={barStart}
              durationFrames={pacing.fastEntrance}
              padding="22px 24px 18px 24px"
              sheen={false}
              style={{ width: "100%" }}
            >
              <div className="flex w-full flex-col gap-3">
                {highlightNote && (
                  <div className="flex items-center justify-between">
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 22,
                        fontWeight: 800,
                        color: neutral.inkSecondary,
                      }}
                    >
                      مسار النمو الفعلي
                    </span>
                    <span
                      className="rounded-full px-3.5 py-1"
                      style={{
                        background: `${accentStroke}20`,
                        border: `1px solid ${accentStroke}77`,
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 20,
                        fontWeight: 800,
                        color: isLight ? KAYAN_COLORS.purple : "#EDE9FE",
                      }}
                    >
                      {highlightNote}
                    </span>
                  </div>
                )}

                <div dir="ltr" className="relative w-full">
                  <svg
                    width="100%"
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    fill="none"
                    style={{ display: "block", overflow: "visible" }}
                  >
                    <defs>
                      <linearGradient id="kayan-line-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={accentStroke} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={accentStroke} stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Gridlines */}
                    {[100, 75, 50, 25].map((tick) => {
                      const y = padT + plotH - ((tick - minVal) / valSpan) * plotH;
                      return (
                        <g key={tick}>
                          <text
                            x={4}
                            y={y + 4}
                            fill={neutral.inkMuted}
                            fontSize={13}
                            fontWeight={700}
                            fontFamily={KAYAN_FONTS.mono}
                            opacity={0.7}
                          >
                            {tick}%
                          </text>
                          <line
                            x1={padL}
                            y1={y}
                            x2={svgW - padR}
                            y2={y}
                            stroke={neutral.divider}
                            strokeWidth={1}
                            strokeDasharray="4 5"
                          />
                        </g>
                      );
                    })}

                    {/* Progressive Area Tint */}
                    <path
                      d={areaPathD}
                      fill="url(#kayan-line-area)"
                      opacity={interpolate(lineProgress, [0.25, 1], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      })}
                    />

                    {/* Animated Evolving Line Path */}
                    <path
                      d={linePathD}
                      stroke={accentStroke}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={evolvedLine.strokeDasharray}
                      strokeDashoffset={evolvedLine.strokeDashoffset}
                    />

                    {/* Data Points & Labels */}
                    {coords.map((pt, idx) => {
                      const ptReveal = interpolate(
                        lineProgress,
                        [
                          Math.max(0, idx / Math.max(1, coords.length) - 0.08),
                          Math.min(1, (idx + 0.65) / Math.max(1, coords.length)),
                        ],
                        [0, 1],
                        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                      );
                      const isKey = idx === highlightedIdx;
                      return (
                        <g key={idx} opacity={ptReveal}>
                          {isKey && (
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={15}
                              fill={`${KAYAN_COLORS.success}26`}
                              stroke={KAYAN_COLORS.success}
                              strokeWidth={1.5}
                            />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isKey ? 7 : 5.5}
                            fill={isKey ? KAYAN_COLORS.success : "#FFFFFF"}
                            stroke={isKey ? "#FFFFFF" : accentStroke}
                            strokeWidth={2.5}
                          />
                          <text
                            x={pt.x}
                            y={pt.y - 16}
                            textAnchor="middle"
                            fill={
                              isKey
                                ? isLight
                                  ? KAYAN_COLORS.successDark
                                  : "#86EFAC"
                                : neutral.ink
                            }
                            fontSize={isKey ? 20 : 16}
                            fontWeight={900}
                            fontFamily={KAYAN_FONTS.mono}
                          >
                            {pt.valueLabel ?? `${pt.value}%`}
                          </text>
                          <text
                            x={pt.x}
                            y={svgH - 6}
                            textAnchor="middle"
                            fill={isKey ? neutral.ink : neutral.inkMuted}
                            fontSize={16}
                            fontWeight={800}
                            fontFamily={KAYAN_FONTS.display}
                          >
                            {pt.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Key Point Indicator Stem */}
                    {highlightPt && lineProgress > 0.85 && (
                      <line
                        x1={highlightPt.x}
                        y1={highlightPt.y + 15}
                        x2={highlightPt.x}
                        y2={padT + plotH}
                        stroke={KAYAN_COLORS.success}
                        strokeWidth={1.5}
                        strokeDasharray="3 4"
                        opacity={0.65}
                      />
                    )}
                  </svg>
                </div>
              </div>
            </StudioSurface>
          )}

          {/* Variant 2: KPI Storytelling Grid */}
          {variant === "kpi-grid" && (
            <div className="grid w-full grid-cols-2 gap-3.5">
              {resolvedKpis.map((card, idx) => {
                const startF = barStart + idx * 5;
                const beat = computeBeatMotion(frame, fps, {
                  preset: dirPreset?.defaultMotionPreset ?? "technical",
                  startFrame: startF,
                  direction: "up",
                  distance: 18,
                });
                const cardU = interpolate(
                  frame,
                  [startF, startF + Math.max(12, Math.round(durationInFrames * 0.28))],
                  [0, 1],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: MOTION_EASING.expoOut,
                  }
                );
                const CardIcon = card.icon ?? Activity;
                const cardVal = formatCounter(
                  card.value * cardU,
                  card.format ?? "integer",
                  decimals
                );

                return (
                  <div key={idx} style={beat.style}>
                    <StudioSurface
                      theme={effectiveTheme}
                      accent={
                        card.tone === "success"
                          ? "success"
                          : card.tone === "danger"
                            ? "danger"
                            : card.tone === "brand"
                              ? "brand"
                              : "none"
                      }
                      animateEntrance={false}
                      padding="20px 22px"
                      radius={22}
                      sheen={false}
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <AnimatedIcon
                            icon={CardIcon}
                            tone={card.tone ?? "brand"}
                            theme={effectiveTheme}
                            size={24}
                            capsule
                            glow={false}
                            pulse={false}
                            sheen={false}
                            startFrame={startF}
                          />
                          {card.delta && (
                            <span
                              dir="ltr"
                              className="rounded-full px-3 py-0.5"
                              style={{
                                background: isLight
                                  ? "rgba(15, 23, 42, 0.06)"
                                  : "rgba(255, 255, 255, 0.07)",
                                border: `1px solid ${neutral.hairline}`,
                                fontFamily: KAYAN_FONTS.mono,
                                fontSize: 15,
                                fontWeight: 800,
                                color:
                                  card.tone === "success"
                                    ? isLight
                                      ? KAYAN_COLORS.successDark
                                      : "#86EFAC"
                                    : neutral.inkSecondary,
                              }}
                            >
                              {card.delta}
                            </span>
                          )}
                        </div>
                        <span
                          dir="ltr"
                          style={{
                            fontFamily: KAYAN_FONTS.mono,
                            fontSize: 48,
                            fontWeight: 900,
                            lineHeight: 1.05,
                            color: neutral.ink,
                            textAlign: "right",
                          }}
                        >
                          {card.prefix ?? ""}
                          {cardVal}
                          {card.suffix ?? ""}
                        </span>
                        <span
                          style={{
                            fontFamily: KAYAN_FONTS.display,
                            fontSize: 24,
                            fontWeight: 700,
                            color: neutral.inkMuted,
                          }}
                        >
                          {card.label}
                        </span>
                      </div>
                    </StudioSurface>
                  </div>
                );
              })}
            </div>
          )}

          {/* Variant 3 (Default): Structured Data Storytelling Bar Chart */}
          {variant === "bars" && (
            <StudioSurface
              theme={effectiveTheme}
              accent="none"
              animateEntrance
              delayFrames={barStart}
              durationFrames={pacing.fastEntrance}
              padding="26px 26px 22px 26px"
              sheen={false}
              style={{ width: "100%" }}
            >
              <div className="relative flex w-full flex-col" style={{ height: 340 }}>
                {highlightNote && (
                  <div
                    className="absolute top-0 left-3 z-20 rounded-full px-3.5 py-1"
                    style={{
                      background: `${KAYAN_COLORS.success}1E`,
                      border: `1px solid ${KAYAN_COLORS.success}77`,
                      fontFamily: KAYAN_FONTS.display,
                      fontSize: 18,
                      fontWeight: 800,
                      color: isLight ? KAYAN_COLORS.successDark : "#86EFAC",
                    }}
                  >
                    {highlightNote}
                  </div>
                )}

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
                        style={{ width: Math.floor(680 / Math.max(1, barItems.length)) }}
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
          )}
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
              fontSize: 30,
              fontWeight: 800,
              color: neutral.ink,
            }}
          >
            <AnimatedIcon
              icon={CheckCircle2}
              tone="success"
              theme={effectiveTheme}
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
