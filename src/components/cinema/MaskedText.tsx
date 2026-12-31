import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
  MOTION_EASING,
  MOTION_INTENSITY,
  resolveKineticPacing,
  type CinemaTheme,
  type MotionIntensity,
} from "../../brand/tokens";

export type MaskedTextMotion = "mask-up" | "mask-down" | "spring-up";
export type UnderlineStyle = "clean" | "curved" | "double";

export interface MaskedTextProps {
  /** Text string (supports multi-line via `\n` and mixed Arabic/English RTL content) */
  text: string;
  /** Optional phrase inside `text` to highlight with a live SVG underline via @remotion/paths */
  underlinePhrase?: string;
  /** Draw live SVG underline beneath the entire text line(s) when `underlinePhrase` is omitted */
  underline?: boolean;
  /** Live SVG underline color (defaults to brand accent purple) */
  underlineColor?: string;
  /** Live SVG underline visual shape */
  underlineStyle?: UnderlineStyle;
  /** Underline stroke thickness in px */
  underlineThickness?: number;
  /** Frame delay before reveal starts */
  delayFrames?: number;
  /** Duration of mask reveal in frames (defaults to FPS-scaled kinetic fastEntrance) */
  durationFrames?: number;
  /** Extra frames between multi-line entries */
  lineStaggerFrames?: number;
  /** Delay after line reveal before SVG underline draws */
  underlineDelayFrames?: number;
  /** Duration of SVG underline draw in frames */
  underlineDurationFrames?: number;
  /** Motion style */
  motionStyle?: MaskedTextMotion;
  /** Motion intensity */
  intensity?: MotionIntensity;
  /** Theme for default text ink color */
  theme?: CinemaTheme;
  /** Font size in px */
  fontSize?: number;
  /** Font weight */
  fontWeight?: number;
  /** Line height (kept generous so Arabic diacritics never clip) */
  lineHeight?: number;
  /** Text color override */
  color?: string;
  /** Text alignment */
  align?: "right" | "center" | "left";
  /** Text direction (defaults to "rtl" for Arabic + mixed Latin integrity) */
  dir?: "rtl" | "ltr";
  /** HTML tag wrapper */
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  style?: React.CSSProperties;
}

const UNDERLINE_PATHS: Record<UnderlineStyle, string[]> = {
  clean: ["M 2 9 L 198 9"],
  curved: ["M 3 12 Q 100 2 197 10"],
  double: ["M 3 7 Q 100 2 197 7", "M 14 14 Q 100 10 186 14"],
};

interface LiveUnderlineProps {
  progress: number;
  color: string;
  variant: UnderlineStyle;
  thickness: number;
}

const LiveSvgUnderline: React.FC<LiveUnderlineProps> = ({
  progress,
  color,
  variant,
  thickness,
}) => {
  const pathDefs = UNDERLINE_PATHS[variant];
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped <= 0.001) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 18"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: "-0.12em",
        width: "100%",
        height: "0.24em",
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      {pathDefs.map((d, i) => {
        const subProgress =
          pathDefs.length === 1
            ? clamped
            : interpolate(
                clamped,
                [i * 0.25, Math.min(1, i * 0.25 + 0.75)],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
        const evolved = evolvePath(subProgress, d);
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
            opacity={i === 0 ? 1 : 0.65}
          />
        );
      })}
    </svg>
  );
};

/**
 * KAYAN Cinema v2.0 — MaskedText
 * Bottom-to-top overflow-masked reveal engineered specifically for Arabic RTL
 * and mixed Arabic/English typography:
 * - Preserves 100% Arabic letter joining and diacritics (never splits characters).
 * - Adds vertical ascender/descender breathing padding inside the overflow mask.
 * - Optional live SVG underline driven by `@remotion/paths` (`evolvePath`).
 */
export const MaskedText: React.FC<MaskedTextProps> = ({
  text,
  underlinePhrase,
  underline = false,
  underlineColor = COLOR_PHILOSOPHY.accent.brand,
  underlineStyle = "curved",
  underlineThickness = 4.5,
  delayFrames = 0,
  durationFrames,
  lineStaggerFrames,
  underlineDelayFrames,
  underlineDurationFrames,
  motionStyle = "mask-up",
  intensity = "balanced",
  theme = "dark",
  fontSize = 68,
  fontWeight = 900,
  lineHeight = 1.32,
  color,
  align = "center",
  dir = "rtl",
  as: Tag = "div",
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pacing = resolveKineticPacing(fps);
  const revealDur = durationFrames ?? pacing.fastEntrance;
  const stagger = lineStaggerFrames ?? Math.max(3, Math.round(revealDur * 0.45));
  const ulDelay = underlineDelayFrames ?? Math.max(2, Math.round(revealDur * 0.55));
  const ulDur = underlineDurationFrames ?? Math.max(pacing.fastEntrance, Math.round(fps * 0.36));
  const motion = MOTION_INTENSITY[intensity];
  const inkColor = color ?? COLOR_PHILOSOPHY.neutral[theme].ink;

  const lines = String(text).split("\n");

  const renderLineContent = (line: string, lineUnderlineProgress: number) => {
    if (underlinePhrase && line.includes(underlinePhrase)) {
      const idx = line.indexOf(underlinePhrase);
      const before = line.slice(0, idx);
      const match = line.slice(idx, idx + underlinePhrase.length);
      const after = line.slice(idx + underlinePhrase.length);

      return (
        <>
          {before}
          <span
            style={{
              position: "relative",
              display: "inline-block",
              unicodeBidi: "isolate",
            }}
          >
            {match}
            <LiveSvgUnderline
              progress={lineUnderlineProgress}
              color={underlineColor}
              variant={underlineStyle}
              thickness={underlineThickness}
            />
          </span>
          {after}
        </>
      );
    }

    if (underline) {
      return (
        <span style={{ position: "relative", display: "inline-block" }}>
          {line}
          <LiveSvgUnderline
            progress={lineUnderlineProgress}
            color={underlineColor}
            variant={underlineStyle}
            thickness={underlineThickness}
          />
        </span>
      );
    }

    return line;
  };

  return (
    <Tag
      dir={dir}
      className={className}
      style={{
        margin: 0,
        fontFamily: KAYAN_FONTS.display,
        fontSize,
        fontWeight,
        lineHeight,
        color: inkColor,
        textAlign: align,
        unicodeBidi: "plaintext",
        ...style,
      }}
    >
      {lines.map((line, lineIdx) => {
        const lineStart = delayFrames + lineIdx * stagger;
        const localF = Math.max(0, frame - lineStart);

        let progress: number;
        if (motionStyle === "spring-up") {
          progress = spring({
            frame: localF,
            fps,
            config: KAYAN_SPRINGS.cinemaTight,
            durationInFrames: Math.max(revealDur, pacing.fastEntrance),
          });
        } else {
          progress = interpolate(localF, [0, Math.max(1, revealDur)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: MOTION_EASING.expoOut,
          });
        }

        const directionSign = motionStyle === "mask-down" ? -1 : 1;
        const yPct = (1 - progress) * 112 * directionSign * motion.travelScale;
        const opacity = interpolate(
          localF,
          [0, Math.max(2, Math.round(revealDur * 0.35))],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        const ulStart = lineStart + ulDelay;
        const ulProgress = interpolate(
          frame,
          [ulStart, ulStart + Math.max(1, ulDur)],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: MOTION_EASING.expoOut,
          }
        );

        return (
          <span
            key={lineIdx}
            style={{
              display: "block",
              overflow: "hidden",
              // Safe vertical room for Arabic diacritics (tashkeel) and descenders
              paddingTop: "0.18em",
              paddingBottom: "0.28em",
              marginTop: "-0.18em",
              marginBottom: "-0.22em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                opacity,
                transform: `translate3d(0, ${yPct.toFixed(2)}%, 0)`,
              }}
            >
              {renderLineContent(line, ulProgress)}
            </span>
          </span>
        );
      })}
    </Tag>
  );
};
