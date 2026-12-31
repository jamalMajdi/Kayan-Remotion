import React from "react";
import { CheckCircle2, XCircle, type LucideIcon } from "lucide-react";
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

export interface CompareSide {
  label: string;
  metric: string;
  points: string[];
  note?: string;
  /** Optional custom Lucide icon overriding default XCircle / CheckCircle2 */
  icon?: LucideIcon;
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
  /** Optional top clearance in px when top captions are active */
  topClearancePx?: number;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * Template #2 (v2.0 Cinema Polish): SplitCompareScene
 * Minimalist StudioSurface comparison (Wrong vs Right) with AnimatedIcon headers,
 * MaskedText title, calm 85/15 color discipline, and clean sequential handoff
 * that keeps only one focal panel active at a time.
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

  const fWrong = Math.max(2, Math.round(durationInFrames * 0.06));
  const fDiv = Math.round(durationInFrames * 0.44);
  const fRight = Math.round(durationInFrames * 0.50);

  const divU = interpolate(
    frame,
    [fDiv, fDiv + Math.max(4, pacing.transition)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const vsSp = spring({
    frame: Math.max(0, frame - (fDiv + 2)),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  // Calmly dim wrong panel once the solution panel takes focal spotlight
  const wrongDim = interpolate(
    frame,
    [fRight, fRight + pacing.fastEntrance],
    [1, 0.72],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const renderPanel = (
    side: CompareSide,
    kind: "wrong" | "right",
    startF: number,
    spanF: number,
    dimMultiplier: number
  ) => {
    const isWrong = kind === "wrong";
    const accentColor = isWrong ? KAYAN_COLORS.error : KAYAN_COLORS.success;
    const tone = isWrong ? "danger" : "success";
    const surfaceAccent = isWrong ? "danger" : "success";
    const SideIcon = side.icon ?? (isWrong ? XCircle : CheckCircle2);

    const pts = side.points.slice(0, 4);
    const pointStep = Math.max(
      4,
      Math.round((spanF * 0.56) / Math.max(1, pts.length))
    );
    const fMetric = startF + Math.round(spanF * 0.55);
    const fNote = startF + Math.round(spanF * 0.72);
    const metricSp = spring({
      frame: Math.max(0, frame - fMetric),
      fps,
      config: KAYAN_SPRINGS.cinemaTight,
      durationInFrames: pacing.fastEntrance,
    });
    const noteOp = interpolate(
      frame,
      [fNote, fNote + Math.max(4, pacing.fastEntrance)],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    return (
      <div style={{ flex: 1, display: "flex", opacity: dimMultiplier }}>
        <StudioSurface
          theme={theme}
          accent={surfaceAccent}
          animateEntrance
          delayFrames={startF}
          durationFrames={pacing.fastEntrance}
          padding="24px 30px"
          sheen={!isWrong}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Panel Header */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <AnimatedIcon
                icon={SideIcon}
                tone={tone}
                theme={theme}
                size={30}
                capsule
                glow
                pulse={false}
                sheen={false}
                startFrame={startF}
                durationFrames={pacing.fastEntrance}
              />
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 40,
                  fontWeight: 900,
                  color: neutral.ink,
                }}
              >
                {side.label}
              </span>
            </div>

            <span
              dir="ltr"
              className="whitespace-nowrap rounded-full px-5 py-1.5"
              style={{
                opacity: interpolate(frame, [fMetric, fMetric + 6], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `scale(${(0.84 + 0.16 * metricSp).toFixed(4)})`,
                background: `${accentColor}1E`,
                border: `1.5px solid ${accentColor}99`,
                color: isLight
                  ? isWrong
                    ? COLOR_PHILOSOPHY.accent.dangerDark
                    : COLOR_PHILOSOPHY.accent.successDark
                  : isWrong
                    ? "#FDA4AF"
                    : "#86EFAC",
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 25,
                fontWeight: 800,
              }}
            >
              {side.metric}
            </span>
          </div>

          {/* Progressive Bullet Points (calm neutral chips) */}
          <div className="my-3 flex flex-col gap-3">
            {pts.map((pt, i) => {
              const pStart = startF + 5 + i * pointStep;
              const pSp = spring({
                frame: Math.max(0, frame - pStart),
                fps,
                config: KAYAN_SPRINGS.cinemaTight,
                durationInFrames: pacing.fastEntrance,
              });
              const pOp = interpolate(frame, [pStart, pStart + 6], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  className="flex items-center gap-3.5 rounded-2xl px-5 py-2.5"
                  style={{
                    opacity: pOp,
                    transform: `translate3d(${((1 - pSp) * (isWrong ? 22 : -22)).toFixed(1)}px, 0, 0)`,
                    background: neutral.surfaceSubtle,
                    border: `1px solid ${neutral.hairline}`,
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: accentColor }}
                  />
                  <span
                    style={{
                      fontFamily: KAYAN_FONTS.display,
                      fontSize: 33,
                      fontWeight: 700,
                      color: neutral.ink,
                      lineHeight: 1.38,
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
                transform: `translate3d(0, ${((1 - noteOp) * 10).toFixed(1)}px, 0)`,
                fontFamily: KAYAN_FONTS.display,
                fontSize: 28,
                fontWeight: 700,
                color: neutral.inkMuted,
              }}
            >
              {side.note}
            </div>
          )}
        </StudioSurface>
      </div>
    );
  };

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ?? (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={theme}
      accentHex={COLOR_PHILOSOPHY.accent.brand}
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 12,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2.5 text-center"
          style={{
            opacity: Math.min(1, frame / Math.max(4, pacing.fastEntrance)),
            transform: `translate3d(0, ${((1 - headSp) * -18).toFixed(1)}px, 0)`,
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
            fontSize={74}
            fontWeight={900}
            lineHeight={1.22}
            delayFrames={2}
            durationFrames={pacing.fastEntrance}
          />
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 36,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Top/Bottom Sequential Comparison Arena */}
        <div className="mt-4 flex w-full flex-1 flex-col justify-between gap-4">
          {renderPanel(
            wrong,
            "wrong",
            fWrong,
            Math.max(18, fDiv - fWrong),
            wrongDim
          )}

          {/* Restrained Hairline Divider + VS Pill */}
          <div className="relative flex h-[50px] w-full items-center justify-center">
            <div
              className="absolute inset-x-0 h-[2px] rounded-full"
              style={{
                background: `linear-gradient(90deg, ${KAYAN_COLORS.error}88 0%, ${neutral.divider} 50%, ${KAYAN_COLORS.success}88 100%)`,
                opacity: divU,
                transform: `scaleX(${divU.toFixed(4)})`,
              }}
            />
            <div
              dir="ltr"
              className="relative z-10 flex h-[48px] w-[84px] items-center justify-center rounded-full"
              style={{
                background: isLight ? "#FFFFFF" : COLOR_PHILOSOPHY.neutral.dark.canvasAlt,
                border: `1.5px solid ${COLOR_PHILOSOPHY.accent.brand}`,
                color: neutral.ink,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 24,
                fontWeight: 900,
                opacity: divU,
                transform: `scale(${(0.75 + 0.25 * vsSp).toFixed(4)})`,
              }}
            >
              {dividerLabel}
            </div>
          </div>

          {renderPanel(
            right,
            "right",
            fRight,
            Math.max(20, durationInFrames - fRight - 4),
            1
          )}
        </div>
      </div>
    </SceneShell>
  );
};
