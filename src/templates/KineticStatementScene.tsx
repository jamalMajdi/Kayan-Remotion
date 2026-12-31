import React from "react";
import { evolvePath } from "@remotion/paths";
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
  type CreativeDirectionName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { getCreativeDirection, resolveCreativeVariation } from "../brand/presets";
import { SceneShell, type SceneTheme } from "../components/SceneShell";
import {
  MaskedText,
  ParallaxLayer,
  useBeatMotion,
} from "../components/cinema";

export interface KineticStatementProps {
  theme?: SceneTheme;
  /** Unified v3.0 Creative Direction (ideal with "editorial-minimal", "documentary", "bold-advertising") */
  direction?: CreativeDirectionName;
  /** Deterministic variation seed */
  variationSeed?: string;
  mood?: VisualMood;
  /** Optional restrained eyebrow kicker above the statement */
  eyebrow?: string;
  /** Optional oversized editorial index watermark (e.g. "01", "04") rendered inside ParallaxLayer */
  indexNumber?: string;
  /** 2 to 4 impactful display lines staggered chronologically */
  lines: string[];
  /** Phrase inside one of the lines highlighted with live `@remotion/paths` underline */
  highlightPhrase?: string;
  /** Optional supporting micro-caption underneath the statement */
  supportingCaption?: string;
  /** Crisp vertical RTL editorial accent bar on the start edge (default true) */
  accentBar?: boolean;
  /** Text alignment ("right" for authentic Arabic magazine editorial | "center") */
  align?: "right" | "center";
  captionClearance?: boolean;
  topClearancePx?: number;
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * KAYAN v3.0 — KineticStatementScene (Editorial Typographic Impact Beat)
 * Full-bleed typographic impact scene with ZERO card stacks — breaks visual monotony
 * between data/UI scenes using oversized staggered `MaskedText`, live `@remotion/paths`
 * accent rule & keyword underline, and `ParallaxLayer` editorial index depth.
 */
export const KineticStatementScene: React.FC<KineticStatementProps> = ({
  theme,
  direction = "editorial-minimal",
  variationSeed,
  mood,
  eyebrow,
  indexNumber = "01",
  lines,
  highlightPhrase,
  supportingCaption,
  accentBar = true,
  align = "right",
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const dirPreset = getCreativeDirection(direction);
  const effectiveTheme: SceneTheme = theme ?? dirPreset.baseTheme;
  const isLight = effectiveTheme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[effectiveTheme];
  const pacing = resolveKineticPacing(fps);
  const variation = resolveCreativeVariation(
    direction,
    variationSeed ?? "kinetic-statement"
  );
  const accentHex = variation.accentHex;
  const secondaryHex = variation.secondaryAccentHex;

  const displayLines = lines.slice(0, 4);
  const isRight = align === "right";
  const fontSize =
    displayLines.length <= 2 ? 84 : displayLines.length === 3 ? 74 : 64;

  const eyebrowBeat = useBeatMotion({
    preset: dirPreset.defaultMotionPreset,
    startFrame: 0,
    direction: isRight ? "left" : "down",
    distance: 18,
  });

  // Animated vertical editorial accent stroke drawn via @remotion/paths
  const barProgress = interpolate(
    frame,
    [2, Math.max(12, Math.round(durationInFrames * 0.34))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const barHeight = displayLines.length * 106 + 44;
  const barPathD = `M 4 4 L 4 ${barHeight - 4}`;
  const evolvedBar = evolvePath(barProgress, barPathD);

  // Horizontal editorial signature divider under the statement
  const ruleStart = Math.max(10, Math.round(pacing.fastEntrance * 1.4));
  const ruleProgress = interpolate(
    frame,
    [ruleStart, ruleStart + Math.max(10, pacing.fastEntrance)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const rulePathD = "M 0 3 L 260 3";
  const evolvedRule = evolvePath(ruleProgress, rulePathD);

  const captionBeat = useBeatMotion({
    preset: "cinematic",
    startFrame: ruleStart + 4,
    direction: "up",
    distance: 16,
  });

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={effectiveTheme}
      direction={direction}
      variationSeed={variationSeed}
      mood={mood ?? direction}
      accentHex={accentHex}
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="relative flex h-full w-full flex-col justify-center"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : 24,
          paddingBottom: captionClearance ? 160 : 24,
          alignItems: isRight ? "flex-start" : "center",
        }}
      >
        {/* Oversized Low-Contrast Editorial Watermark Index in Background Parallax Plane */}
        {indexNumber && (
          <ParallaxLayer
            depth={-0.24}
            travelY={26}
            style={{
              position: "absolute",
              top: topClearancePx > 0 ? topClearancePx - 20 : 40,
              left: 0,
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            <span
              dir="ltr"
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 220,
                fontWeight: 900,
                lineHeight: 0.9,
                color: isLight
                  ? "rgba(17, 19, 24, 0.055)"
                  : "rgba(255, 255, 255, 0.055)",
              }}
            >
              {indexNumber}
            </span>
          </ParallaxLayer>
        )}

        {/* Pure Typographic Statement Block (ZERO card wrapper!) */}
        <div
          dir="rtl"
          className="relative z-10 flex w-full flex-col gap-6"
          style={{
            alignItems: isRight ? "flex-start" : "center",
            textAlign: isRight ? "right" : "center",
          }}
        >
          {/* Editorial Eyebrow */}
          {eyebrow && (
            <div
              className="flex items-center gap-3"
              style={eyebrowBeat.style}
            >
              <span
                style={{
                  width: 32,
                  height: 3,
                  borderRadius: 9999,
                  background: `linear-gradient(90deg, ${accentHex}, ${secondaryHex})`,
                }}
              />
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 27,
                  fontWeight: 800,
                  color: isLight ? KAYAN_COLORS.purple : KAYAN_COLORS.purpleHi,
                }}
              >
                {eyebrow}
              </span>
            </div>
          )}

          {/* Staggered Display Lines + Optional Vertical Editorial Bar */}
          <div
            className="relative flex w-full items-stretch gap-6"
            style={{
              justifyContent: isRight ? "flex-start" : "center",
            }}
          >
            {accentBar && isRight && (
              <svg
                width={8}
                height={barHeight}
                viewBox={`0 0 8 ${barHeight}`}
                fill="none"
                className="shrink-0"
                aria-hidden="true"
              >
                <path
                  d={barPathD}
                  stroke={accentHex}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray={evolvedBar.strokeDasharray}
                  strokeDashoffset={evolvedBar.strokeDashoffset}
                />
              </svg>
            )}

            <ParallaxLayer
              depth={0.18}
              travelY={18}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                alignItems: isRight ? "flex-start" : "center",
              }}
            >
              {displayLines.map((line, i) => {
                const lineDelay = 3 + i * Math.max(4, Math.round(pacing.fastEntrance * 0.55));
                const containsHighlight =
                  highlightPhrase && line.includes(highlightPhrase);
                return (
                  <MaskedText
                    key={i}
                    as="h2"
                    text={line}
                    underlinePhrase={containsHighlight ? highlightPhrase : undefined}
                    underlineColor={
                      accentHex === KAYAN_COLORS.orange
                        ? KAYAN_COLORS.orange
                        : KAYAN_COLORS.purple
                    }
                    theme={effectiveTheme}
                    fontSize={fontSize}
                    fontWeight={dirPreset.typography.headlineWeight}
                    lineHeight={1.24}
                    align={isRight ? "right" : "center"}
                    delayFrames={lineDelay}
                    durationFrames={pacing.fastEntrance}
                  />
                );
              })}
            </ParallaxLayer>
          </div>

          {/* Live Horizontal Rule + Supporting Micro-Caption */}
          <div
            className="flex flex-col gap-4 pt-2"
            style={{
              alignItems: isRight ? "flex-start" : "center",
            }}
          >
            <svg
              width={260}
              height={6}
              viewBox="0 0 260 6"
              fill="none"
              aria-hidden="true"
            >
              <path
                d={rulePathD}
                stroke={secondaryHex}
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray={evolvedRule.strokeDasharray}
                strokeDashoffset={evolvedRule.strokeDashoffset}
              />
            </svg>

            {supportingCaption && (
              <p
                className="m-0 max-w-[740px]"
                style={{
                  ...captionBeat.style,
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 32,
                  fontWeight: 600,
                  lineHeight: 1.45,
                  color: neutral.inkSecondary,
                }}
              >
                {supportingCaption}
              </p>
            )}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
