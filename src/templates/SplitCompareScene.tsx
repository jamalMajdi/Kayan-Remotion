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
  mood?: VisualMood;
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
 * Template #2 (v2.1 Visual Excellence): SplitCompareScene
 * Choreographed spatial handoff that eliminates the empty bottom void:
 * - Phase 1: Panel 1 ("wrong") enters vertically centered, owning 100% focal weight.
 * - Phase 2: Panel 1 glides smoothly upward and softly dims as the VS hairline expands
 *   and Panel 2 ("right") rises cleanly into the lower slot with a full reading hold.
 */
export const SplitCompareScene: React.FC<SplitCompareProps> = ({
  theme = "dark",
  mood,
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

  // Tighter choreography so BOTH panels are fully settled for a long reading hold
  const fWrong = Math.max(2, Math.round(durationInFrames * 0.05));
  const fGlide = Math.round(durationInFrames * 0.36);
  const fDiv = fGlide + Math.max(2, Math.round(pacing.transition * 0.4));
  const fRight = fDiv + Math.max(2, Math.round(pacing.transition * 0.45));

  // Smooth vertical glide: Panel 1 starts centered (+175px) -> glides cleanly to top slot (0px)
  const glideU = interpolate(
    frame,
    [fGlide, fGlide + Math.max(7, pacing.fastEntrance)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const wrongOffsetY = interpolate(glideU, [0, 1], [170, 0]);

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
    frame: Math.max(0, frame - (fDiv + 1)),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  // Gently dim top panel once solution takes spotlight
  const wrongDim = interpolate(
    frame,
    [fRight, fRight + pacing.fastEntrance],
    [1, 0.74],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const renderPanel = (
    side: CompareSide,
    kind: "wrong" | "right",
    startF: number,
    spanF: number,
    dimMultiplier: number,
    extraTranslateY: number
  ) => {
    const isWrong = kind === "wrong";
    const accentColor = isWrong ? KAYAN_COLORS.error : KAYAN_COLORS.success;
    const tone = isWrong ? "danger" : "success";
    const surfaceAccent = isWrong ? "danger" : "success";
    const SideIcon = side.icon ?? (isWrong ? XCircle : CheckCircle2);

    const pts = side.points.slice(0, 4);
    const pointStep = Math.max(
      3,
      Math.round((spanF * 0.48) / Math.max(1, pts.length))
    );
    const fMetric = startF + Math.round(spanF * 0.42);
    const fNote = startF + Math.round(spanF * 0.62);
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
      <div
        style={{
          width: "100%",
          opacity: dimMultiplier,
          transform:
            Math.abs(extraTranslateY) > 0.1
              ? `translate3d(0, ${extraTranslateY.toFixed(1)}px, 0)`
              : undefined,
        }}
      >
        <StudioSurface
          theme={theme}
          accent={surfaceAccent}
          animateEntrance
          delayFrames={startF}
          durationFrames={pacing.fastEntrance}
          padding="22px 26px"
          sheen={!isWrong}
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {/* Panel Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <AnimatedIcon
                icon={SideIcon}
                tone={tone}
                theme={theme}
                size={28}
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
                  fontSize: 36,
                  fontWeight: 900,
                  color: neutral.ink,
                }}
              >
                {side.label}
              </span>
            </div>

            <span
              dir="ltr"
              className="whitespace-nowrap rounded-full px-4 py-1"
              style={{
                opacity: interpolate(frame, [fMetric, fMetric + 6], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `scale(${(0.86 + 0.14 * metricSp).toFixed(4)})`,
                background: `${accentColor}1C`,
                border: `1.5px solid ${accentColor}99`,
                color: isLight
                  ? isWrong
                    ? COLOR_PHILOSOPHY.accent.dangerDark
                    : COLOR_PHILOSOPHY.accent.successDark
                  : isWrong
                    ? "#FDA4AF"
                    : "#86EFAC",
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 23,
                fontWeight: 800,
              }}
            >
              {side.metric}
            </span>
          </div>

          {/* Progressive Bullet Points */}
          <div className="flex flex-col gap-2.5">
            {pts.map((pt, i) => {
              const pStart = startF + 4 + i * pointStep;
              const pSp = spring({
                frame: Math.max(0, frame - pStart),
                fps,
                config: KAYAN_SPRINGS.cinemaTight,
                durationInFrames: pacing.fastEntrance,
              });
              const pOp = interpolate(frame, [pStart, pStart + 5], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-2xl px-4 py-2.5"
                  style={{
                    opacity: pOp,
                    transform: `translate3d(${((1 - pSp) * (isWrong ? 20 : -20)).toFixed(1)}px, 0, 0)`,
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
                      fontSize: 31,
                      fontWeight: 700,
                      color: neutral.ink,
                      lineHeight: 1.36,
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
                transform: `translate3d(0, ${((1 - noteOp) * 8).toFixed(1)}px, 0)`,
                fontFamily: KAYAN_FONTS.display,
                fontSize: 26,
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
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={theme}
      mood={mood}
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

        {/* Choreographed Centered-to-Split Comparison Arena */}
        <div className="mt-3 flex w-full flex-1 flex-col items-center justify-center gap-3.5">
          {renderPanel(
            wrong,
            "wrong",
            fWrong,
            Math.max(14, fGlide - fWrong),
            wrongDim,
            wrongOffsetY
          )}

          {/* Hairline VS Divider */}
          <div className="relative flex h-[44px] w-full items-center justify-center">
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
              className="relative z-10 flex h-[44px] w-[78px] items-center justify-center rounded-full"
              style={{
                background: isLight
                  ? "#FFFFFF"
                  : COLOR_PHILOSOPHY.neutral.dark.canvasAlt,
                border: `1.5px solid ${COLOR_PHILOSOPHY.accent.brand}`,
                color: neutral.ink,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 22,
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
            Math.max(18, Math.round((durationInFrames - fRight) * 0.72)),
            1,
            0
          )}
        </div>
      </div>
    </SceneShell>
  );
};
