import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";

export interface TimedWord {
  word: string;
  startSec: number;
  endSec: number;
}

export interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
  /** Optional word(s) to highlight with KAYAN orange (#E14B22) instead of purple (#6C3AED) */
  highlight?: string;
  accent?: "purple" | "orange";
  /** Optional Whisper-ready per-word timestamps */
  words?: TimedWord[];
}

export type CaptionPosition = "top" | "bottom" | "none";

interface WordByWordCaptionProps {
  captions: CaptionCue[];
  position?: CaptionPosition;
  theme?: "dark" | "light";
}

function normAr(s: string): string {
  return String(s || "")
    .replace(/[\u064B-\u065F\u0670\u0640.,،:!؟؛…"'()«»\-–—]/g, "")
    .trim();
}

function buildTimedWords(cue: CaptionCue): TimedWord[] {
  if (Array.isArray(cue.words) && cue.words.length > 0) {
    return cue.words;
  }
  const rawWords = String(cue.text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (rawWords.length === 0) return [];

  const weights = rawWords.map((w) => Math.max(2, normAr(w).length || w.length));
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const dur = Math.max(0.05, cue.endSec - cue.startSec);

  let acc = 0;
  return rawWords.map((word, idx) => {
    const startSec = cue.startSec + (acc / totalW) * dur;
    acc += weights[idx];
    const endSec =
      idx === rawWords.length - 1
        ? cue.endSec
        : cue.startSec + (acc / totalW) * dur;
    return { word, startSec, endSec };
  });
}

/**
 * Zero Layout Shift Arabic Word-by-Word Pill Highlight Caption:
 * - Every word has IDENTICAL fixed `display: inline-block`, `padding: "4px 12px"`, `borderRadius: 10`
 *   in idle, past, and active states so adjacent Arabic words NEVER shift horizontally.
 * - Supports Whisper-style `words[]` timestamps OR proportional length-weighted distribution.
 * - Adapts automatically to `theme: "dark" | "light"` and `position: "top" | "bottom" | "none"`.
 */
export const WordByWordCaption: React.FC<WordByWordCaptionProps> = ({
  captions,
  position = "bottom",
  theme = "dark",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (position === "none" || !captions || captions.length === 0) {
    return null;
  }

  const t = frame / fps;
  const activeCue = captions.find((c) => t >= c.startSec && t <= c.endSec);
  if (!activeCue) return null;

  const timedWords = buildTimedWords(activeCue);
  if (timedWords.length === 0) return null;

  const hiSet = new Set(
    String(activeCue.highlight || "")
      .trim()
      .split(/\s+/)
      .map(normAr)
      .filter(Boolean)
  );

  const localFrames = Math.max(0, Math.round((t - activeCue.startSec) * fps));
  const pillSpring = spring({
    frame: localFrames,
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const fadeOut = interpolate(
    t,
    [Math.max(activeCue.startSec, activeCue.endSec - 0.12), activeCue.endSec],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fadeIn = interpolate(
    t,
    [activeCue.startSec, activeCue.startSec + 0.08],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  let activeIdx = timedWords.length - 1;
  for (let i = 0; i < timedWords.length; i++) {
    if (t <= timedWords[i].endSec) {
      activeIdx = i;
      break;
    }
  }

  const isLight = theme === "light";
  const idleTextColor = isLight ? KAYAN_COLORS.lightInk : "#FFFFFF";

  const containerStyle: React.CSSProperties =
    position === "top"
      ? { top: 220, bottom: "auto" }
      : { bottom: 400, top: "auto" };

  return (
    <div
      dir="rtl"
      className="pointer-events-none absolute left-[90px] z-50 flex w-[900px] items-center justify-center"
      style={containerStyle}
    >
      <div
        className="flex max-w-[890px] flex-wrap items-center justify-center gap-x-1 gap-y-1 rounded-[22px] px-[22px] py-[12px] text-center"
        style={{
          fontFamily: KAYAN_FONTS.display,
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.38,
          background: isLight
            ? "rgba(255, 255, 255, 0.94)"
            : "rgba(10, 11, 16, 0.88)",
          border: isLight
            ? "2px solid rgba(108, 58, 237, 0.34)"
            : "1.5px solid rgba(108, 58, 237, 0.50)",
          boxShadow: isLight
            ? "0 18px 46px rgba(15, 23, 42, 0.14), 0 0 0 4px rgba(108, 58, 237, 0.06)"
            : "0 18px 48px rgba(0, 0, 0, 0.80), 0 0 28px rgba(108, 58, 237, 0.22)",
          opacity: fadeIn * fadeOut,
          transform: `translate3d(0, ${((1 - pillSpring) * 18).toFixed(1)}px, 0) scale(${(0.92 + 0.08 * pillSpring).toFixed(4)})`,
        }}
      >
        {timedWords.map((tw, idx) => {
          const isActive = idx === activeIdx;
          const isAccentWord =
            activeCue.accent === "orange" ||
            (hiSet.size > 0 && hiSet.has(normAr(tw.word)));
          const activeBg = isAccentWord
            ? KAYAN_COLORS.orange
            : KAYAN_COLORS.purple;

          const wordElapsedFrames = isActive
            ? Math.max(0, Math.round((t - tw.startSec) * fps))
            : 0;
          const wordPop = isActive
            ? spring({
                frame: wordElapsedFrames,
                fps,
                config: KAYAN_SPRINGS.press,
              })
            : 0;

          return (
            <span
              key={`${idx}-${tw.word}`}
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: 10,
                backgroundColor: isActive ? activeBg : "transparent",
                color: isActive ? "#FFFFFF" : idleTextColor,
                opacity: isActive ? 1 : idx < activeIdx ? 0.94 : 0.78,
                transform: `scale(${(1 + 0.05 * wordPop).toFixed(4)})`,
                boxShadow: isActive
                  ? isAccentWord
                    ? "0 6px 22px rgba(225, 75, 34, 0.58)"
                    : "0 6px 22px rgba(108, 58, 237, 0.58)"
                  : "none",
              }}
            >
              {tw.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
