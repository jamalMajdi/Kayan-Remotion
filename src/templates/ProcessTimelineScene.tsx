import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  Check,
  Code2,
  Compass,
  Layers,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_COLORS,
  KAYAN_FONTS,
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
  useBeatMotion,
} from "../components/cinema";

export interface ProcessStep {
  title: string;
  detail?: string;
  badge?: string;
  duration?: string;
  icon?: LucideIcon;
  tone?: CinemaTone;
}

export interface ProcessTimelineProps {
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
  /** 3 to 5 journey steps */
  steps: ProcessStep[];
  /** Optional pinned active step index (defaults to automatic live progression across scene duration) */
  activeStepIndex?: number;
  footerNote?: string;
  captionClearance?: boolean;
  topClearancePx?: number;
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

const DEFAULT_STEP_ICONS: LucideIcon[] = [
  Compass,
  Layers,
  Code2,
  ShieldCheck,
  Rocket,
];

/**
 * KAYAN v3.0 — ProcessTimelineScene (Process Journey)
 * RTL-anchored vertical progress rail drawn live via `@remotion/paths` (`evolvePath`)
 * with progressive node states (completed / active / upcoming), 85/15 accent emphasis,
 * and clean spacing for 3–5 steps inside Reels safe zones.
 */
export const ProcessTimelineScene: React.FC<ProcessTimelineProps> = ({
  theme,
  direction,
  variationSeed,
  mood,
  stepBadge,
  stepLabel,
  title,
  subtext,
  steps,
  activeStepIndex,
  footerNote,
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
    ? resolveCreativeVariation(direction, variationSeed ?? "process")
    : null;
  const accentHex = variation?.accentHex ?? KAYAN_COLORS.purple;

  const list = steps.slice(0, 5);
  const count = Math.max(1, list.length);
  const isCompact = count >= 5;

  const headBeat = useBeatMotion({
    preset: dirPreset?.defaultMotionPreset ?? "kinetic-type",
    startFrame: 0,
    direction: "down",
    distance: 16,
  });

  // Progressive timeline travel settles around ~70% of scene for calm reading hold
  const railProgress = interpolate(
    frame,
    [Math.round(durationInFrames * 0.08), Math.round(durationInFrames * 0.7)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.cubicInOut,
    }
  );

  const computedActiveIdx =
    typeof activeStepIndex === "number"
      ? Math.max(0, Math.min(count - 1, activeStepIndex))
      : Math.min(count - 1, Math.floor(railProgress * count));

  const railHeight = isCompact ? 620 : count === 4 ? 580 : 500;
  const railPathD = `M 22 24 L 22 ${railHeight - 24}`;
  const evolvedRail = evolvePath(railProgress, railPathD);

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={effectiveTheme}
      direction={direction}
      variationSeed={variationSeed}
      mood={mood ?? direction ?? (isLight ? "premium-light" : "cinematic-dark")}
      accentHex={accentHex}
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 14,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={headBeat.style}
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
            fontSize={62}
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
                fontSize: 30,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* RTL Stepped Vertical Timeline Stage */}
        <div className="relative my-3 flex w-full flex-1 items-center justify-center">
          <div
            dir="rtl"
            className="relative flex w-full items-stretch"
            style={{
              minHeight: railHeight,
              paddingRight: 64,
            }}
          >
            {/* Right-Side Live Progress Rail (anchored at exact x = 22px from right edge) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0"
              style={{ right: 0, width: 44 }}
            >
              <svg
                width={44}
                height="100%"
                viewBox={`0 0 44 ${railHeight}`}
                preserveAspectRatio="none"
                fill="none"
                style={{ display: "block" }}
              >
                <path
                  d={railPathD}
                  stroke={neutral.divider}
                  strokeWidth={3}
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
                {railProgress > 0.01 && (
                  <path
                    d={railPathD}
                    stroke={accentHex}
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeDasharray={evolvedRail.strokeDasharray}
                    strokeDashoffset={evolvedRail.strokeDashoffset}
                  />
                )}
              </svg>
            </div>

            {/* Step Cards Column */}
            <div className="flex flex-1 flex-col justify-between gap-3">
              {list.map((step, i) => {
                const state: "completed" | "active" | "upcoming" =
                  i < computedActiveIdx
                    ? "completed"
                    : i === computedActiveIdx
                      ? "active"
                      : "upcoming";

                const stepStart = Math.round(
                  durationInFrames * (0.06 + (i / count) * 0.44)
                );
                const beat = computeBeatMotion(frame, fps, {
                  preset: dirPreset?.defaultMotionPreset ?? "kinetic-type",
                  startFrame: stepStart,
                  direction: "left",
                  distance: 22,
                });

                const StepIcon =
                  step.icon ??
                  DEFAULT_STEP_ICONS[i % DEFAULT_STEP_ICONS.length];
                const isActive = state === "active";
                const isCompleted = state === "completed";

                const nodeColor = isCompleted
                  ? KAYAN_COLORS.success
                  : isActive
                    ? accentHex
                    : neutral.divider;
                const dotSize = isActive ? 38 : 30;

                return (
                  <div
                    key={i}
                    className="relative flex items-center"
                    style={beat.style}
                  >
                    {/* Rail Node Dot dead-centered on the x = 22px rail (card right edge is at 64px -> rail center is 42px right of card) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute flex items-center justify-center rounded-full"
                      style={{
                        right: -(42 + dotSize / 2),
                        width: dotSize,
                        height: dotSize,
                        background: isCompleted
                          ? KAYAN_COLORS.success
                          : isActive
                            ? accentHex
                            : isLight
                              ? "#FFFFFF"
                              : "#121622",
                        border: `2.5px solid ${nodeColor}`,
                        boxShadow: isActive
                          ? `0 0 0 6px ${accentHex}2A`
                          : "none",
                      }}
                    >
                      {isCompleted ? (
                        <Check size={16} color="#FFFFFF" strokeWidth={3} />
                      ) : (
                        <span
                          dir="ltr"
                          style={{
                            fontFamily: KAYAN_FONTS.mono,
                            fontSize: 13,
                            fontWeight: 900,
                            color: isActive ? "#FFFFFF" : neutral.inkMuted,
                          }}
                        >
                          {i + 1}
                        </span>
                      )}
                    </div>

                    <StudioSurface
                      theme={effectiveTheme}
                      accent={isActive ? "brand" : "none"}
                      animateEntrance={false}
                      radius={20}
                      padding={isCompact ? "13px 18px" : "18px 22px"}
                      sheen={isActive}
                      sheenIntensity={0.65}
                      surfaceOpacity={state === "upcoming" ? 0.72 : 1}
                      style={{
                        width: "100%",
                        opacity: state === "upcoming" ? 0.74 : 1,
                        transform: isActive ? "scale(1.015)" : "scale(1)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <AnimatedIcon
                            icon={StepIcon}
                            tone={
                              isCompleted
                                ? "success"
                                : isActive
                                  ? step.tone ?? "brand"
                                  : "neutral"
                            }
                            theme={effectiveTheme}
                            size={isCompact ? 22 : 26}
                            capsule
                            glow={isActive}
                            pulse={false}
                            sheen={false}
                            startFrame={stepStart}
                          />
                          <div className="flex min-w-0 flex-col text-right">
                            <span
                              style={{
                                fontFamily: KAYAN_FONTS.display,
                                fontSize: isCompact ? 25 : 29,
                                fontWeight: isActive ? 900 : 800,
                                lineHeight: 1.22,
                                color: neutral.ink,
                              }}
                            >
                              {step.title}
                            </span>
                            {step.detail && (
                              <span
                                style={{
                                  fontFamily: KAYAN_FONTS.display,
                                  fontSize: isCompact ? 19 : 21,
                                  fontWeight: 600,
                                  color: neutral.inkMuted,
                                }}
                              >
                                {step.detail}
                              </span>
                            )}
                          </div>
                        </div>

                        {(step.badge || step.duration) && (
                          <span
                            dir="ltr"
                            className="shrink-0 rounded-full px-3 py-1"
                            style={{
                              background: isActive
                                ? `${accentHex}22`
                                : isCompleted
                                  ? "rgba(34,197,94,0.14)"
                                  : isLight
                                    ? "rgba(15,23,42,0.05)"
                                    : "rgba(255,255,255,0.06)",
                              border: `1px solid ${
                                isActive
                                  ? `${accentHex}88`
                                  : isCompleted
                                    ? "rgba(34,197,94,0.45)"
                                    : neutral.hairline
                              }`,
                              fontFamily: KAYAN_FONTS.mono,
                              fontSize: 15,
                              fontWeight: 800,
                              color: isActive
                                ? isLight
                                  ? accentHex
                                  : "#EDE9FE"
                                : isCompleted
                                  ? isLight
                                    ? KAYAN_COLORS.successDark
                                    : "#86EFAC"
                                  : neutral.inkMuted,
                            }}
                          >
                            {step.badge ?? step.duration}
                          </span>
                        )}
                      </div>
                    </StudioSurface>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Optional Footer Summary */}
        {footerNote && (
          <div
            className="inline-flex items-center gap-2.5 rounded-full px-6 py-2.5"
            style={{
              background: isLight
                ? COLOR_PHILOSOPHY.neutral.light.surfaceElevated
                : COLOR_PHILOSOPHY.neutral.dark.surfaceElevated,
              border: `1.5px solid ${accentHex}55`,
              fontFamily: KAYAN_FONTS.display,
              fontSize: 26,
              fontWeight: 800,
              color: neutral.ink,
            }}
          >
            <span>{footerNote}</span>
          </div>
        )}
      </div>
    </SceneShell>
  );
};
