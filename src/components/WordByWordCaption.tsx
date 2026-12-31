import React from "react";
import type { LucideIcon } from "lucide-react";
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
  STUDIO_SHADOWS,
  STUDIO_SURFACES,
  computeSafeZones,
  type CinemaTone,
} from "../brand/tokens";
import { AnimatedIcon } from "./cinema";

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
  /** Optional SVG Lucide icon shown inside the caption pill (Zero-Emoji Policy compliant) */
  icon?: LucideIcon;
  /** Optional tone for the caption icon */
  iconTone?: CinemaTone;
}

export type CaptionPosition = "top" | "bottom" | "none";

interface WordByWordCaptionProps {
  captions: CaptionCue[];
  position?: CaptionPosition;
  theme?: "dark" | "light";
  /** Safe-zone alignment ("platform" keeps vertical 9:16 captions strictly clear of right 15% Reels HUD) */
  safeZoneMode?: "platform" | "symmetric";
}

/** Zero-Emoji sanitizer: removes any stray pictographic emoji from caption text */
const EMOJI_STRIP_RE = /\p{Extended_Pictographic}\uFE0F?/gu;

function sanitizeCaptionWord(raw: string): string {
  return String(raw || "")
    .replace(EMOJI_STRIP_RE, "")
    .trim();
}

/**
 * Normalizes Arabic & English words for accurate highlight matching regardless of
 * Arabic diacritics (tashkeel), tatweel, or Arabic/English punctuation.
 */
function normToken(s: string): string {
  return sanitizeCaptionWord(s)
    .replace(
      /[\u064B-\u065F\u0670\u0640.,،:;!؟؛…?'"()[\]{}«»\-–—/\\]/g,
      ""
    )
    .toLowerCase()
    .trim();
}

/** Detects Latin / numeric tokens so mixed RTL/LTR captions stay cleanly isolated */
function isLatinOrNumeric(word: string): boolean {
  const clean = normToken(word);
  return clean.length > 0 && /^[a-z0-9_+.#%$@-]+$/i.test(clean);
}

function buildTimedWords(cue: CaptionCue): TimedWord[] {
  if (Array.isArray(cue.words) && cue.words.length > 0) {
    return cue.words
      .map((tw) => ({
        ...tw,
        word: sanitizeCaptionWord(tw.word),
      }))
      .filter((tw) => tw.word.length > 0);
  }

  const rawWords = sanitizeCaptionWord(cue.text)
    .split(/\s+/)
    .filter(Boolean);
  if (rawWords.length === 0) return [];

  const weights = rawWords.map((w) => {
    const coreLen = normToken(w).length || w.length;
    // Slight extra weight for trailing sentence punctuation (natural vocal pause)
    const hasPausePunct = /[.,،؛!؟…:]$/.test(w);
    return Math.max(2, coreLen) + (hasPausePunct ? 1.4 : 0);
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const dur = Math.max(0.06, cue.endSec - cue.startSec);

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
 * KAYAN Cinema v2.0 — WordByWordCaption (Zero Layout Shift)
 * - Every word keeps IDENTICAL fixed `display: inline-block`, `padding: "4px 12px"`, `borderRadius: 10`
 *   in idle, past, and active states so adjacent Arabic words NEVER shift horizontally.
 * - Full Arabic + English punctuation normalization for multi-word `highlight` matching.
 * - Mixed RTL/LTR isolation (`unicodeBidi: "isolate"` on Latin/numeric tokens).
 * - Automatically strips raw text emojis per Zero-Emoji Policy and supports optional `cue.icon` via AnimatedIcon.
 * - Adapts automatically to `theme: "dark" | "light"` and `position: "top" | "bottom" | "none"`.
 */
export const WordByWordCaption: React.FC<WordByWordCaptionProps> = ({
  captions,
  position = "bottom",
  theme = "dark",
  safeZoneMode = "platform",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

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
      .map(normToken)
      .filter(Boolean)
  );

  const localFrames = Math.max(0, Math.round((t - activeCue.startSec) * fps));
  const pillSpring = spring({
    frame: localFrames,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
  });

  const fadeOutStart = Math.max(activeCue.startSec, activeCue.endSec - 0.12);
  const fadeOut =
    activeCue.endSec > fadeOutStart
      ? interpolate(t, [fadeOutStart, activeCue.endSec], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const fadeIn = interpolate(
    t,
    [activeCue.startSec, activeCue.startSec + 0.08],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Accurate timing match even across internal pauses in Whisper `words[]`
  let activeIdx = 0;
  for (let i = 0; i < timedWords.length; i++) {
    if (t >= timedWords[i].startSec) {
      activeIdx = i;
    }
    if (t <= timedWords[i].endSec) {
      activeIdx = i;
      break;
    }
  }

  const isLight = theme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const surf = STUDIO_SURFACES[theme];
  const shadows = STUDIO_SHADOWS[theme];
  const idleTextColor = isLight ? neutral.ink : "#FFFFFF";

  const zones = computeSafeZones({
    width,
    height,
    platform: "reels",
    captionPosition: position,
  });
  const topOffset =
    height === 1920 ? 220 : Math.max(zones.platformUi.top + 12, zones.captionZone.top);
  const bottomOffset = height === 1920 ? 430 : Math.round(height * 0.22);
  const isPortraitRef = width === 1080 && height === 1920;
  const leftOffset =
    safeZoneMode === "platform" && isPortraitRef
      ? zones.platformUi.left
      : isPortraitRef
        ? 90
        : Math.round(width * 0.08);
  const rightOffset =
    safeZoneMode === "platform" && isPortraitRef
      ? zones.platformUi.right
      : isPortraitRef
        ? 90
        : Math.round(width * 0.08);
  const containerW = Math.max(320, width - leftOffset - rightOffset);

  const containerStyle: React.CSSProperties =
    position === "top"
      ? { top: topOffset, bottom: "auto", left: leftOffset, width: containerW }
      : {
          bottom: bottomOffset,
          top: "auto",
          left: leftOffset,
          width: containerW,
        };

  return (
    <div
      dir="rtl"
      className="pointer-events-none absolute z-50 flex items-center justify-center"
      style={containerStyle}
    >
      <div
        className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1.5 rounded-[22px] px-[20px] py-[11px] text-center"
        style={{
          maxWidth: containerW - 8,
          fontFamily: KAYAN_FONTS.display,
          fontSize: 40,
          fontWeight: 900,
          lineHeight: 1.4,
          unicodeBidi: "plaintext",
          background: isLight
            ? "rgba(255, 255, 255, 0.95)"
            : "rgba(11, 13, 20, 0.90)",
          border: isLight
            ? `1.5px solid ${surf.border}`
            : "1.5px solid rgba(157, 107, 255, 0.36)",
          boxShadow: isLight
            ? `${shadows.md}, 0 0 0 3px rgba(108, 58, 237, 0.05)`
            : `${shadows.lg}, 0 0 24px rgba(108, 58, 237, 0.16)`,
          opacity: fadeIn * fadeOut,
          transform: `translate3d(0, ${((1 - pillSpring) * 16).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * pillSpring).toFixed(4)})`,
        }}
      >
        {activeCue.icon && (
          <span className="ml-1 inline-flex shrink-0 items-center">
            <AnimatedIcon
              icon={activeCue.icon}
              tone={activeCue.iconTone ?? (activeCue.accent === "orange" ? "danger" : "brand")}
              theme={theme}
              size={30}
              capsule={false}
              glow={false}
              pulse={false}
              sheen={false}
              startFrame={Math.round(activeCue.startSec * fps)}
            />
          </span>
        )}

        {timedWords.map((tw, idx) => {
          const isActive = idx === activeIdx;
          const normalized = normToken(tw.word);
          const isAccentWord =
            activeCue.accent === "orange" ||
            (hiSet.size > 0 && normalized.length > 0 && hiSet.has(normalized));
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

          const latinToken = isLatinOrNumeric(tw.word);

          return (
            <span
              key={`${idx}-${tw.word}`}
              dir={latinToken ? "ltr" : "rtl"}
              style={{
                display: "inline-block",
                unicodeBidi: latinToken ? "isolate" : "normal",
                padding: "4px 12px",
                borderRadius: 10,
                backgroundColor: isActive ? activeBg : "transparent",
                color: isActive ? "#FFFFFF" : idleTextColor,
                opacity: isActive ? 1 : idx < activeIdx ? 0.94 : 0.78,
                transform: `scale(${(1 + 0.045 * wordPop).toFixed(4)})`,
                boxShadow: isActive
                  ? isAccentWord
                    ? "0 6px 20px rgba(225, 75, 34, 0.50)"
                    : "0 6px 20px rgba(108, 58, 237, 0.50)"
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
