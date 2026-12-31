import React from "react";
import { AlertTriangle, Layers, Zap } from "lucide-react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import {
  KAYAN_BRAND,
  KAYAN_COLORS,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
} from "../brand/tokens";
import { ProgressBar } from "../components/ProgressBar";
import { SceneShell, StepBadgePill } from "../components/SceneShell";
import { AnimatedIcon } from "../components/cinema";
import {
  WordByWordCaption,
  type CaptionCue,
} from "../components/WordByWordCaption";
import { ArchitectureFlowScene, OutroBrandScene } from "../templates";

/**
 * KAYAN Remotion Studio — AiVsEngineeringReel (`ai-vs-engineering`)
 * Specs: 1080x1920 @ 30 FPS · Duration: 67.00s (2010 frames)
 * Voiceover lastSpeechEnd = 66.138s -> Trailing silence tail = 0.862s (within 0.8s–1.0s)
 * OutroBrandScene = 210 frames (7.00s exact, within 5s–7s)
 *
 * Exact TransitionSeries Formula (ZERO black frames):
 *   (445 + 463 + 283 + 232 + 427 + 210) - (5 * 10) = 2060 - 50 = 2010 frames
 */
export const AI_VS_ENG_FPS = 30;
export const AI_VS_ENG_DURATION_FRAMES = 2010;

const T = 10;
const S = [445, 463, 283, 232, 427, 210] as const;

// Global scene start frames: [0, 435, 888, 1161, 1383, 1800]
const SCENE_STARTS = [0, 435, 888, 1161, 1383, 1800] as const;

// Top clearance inside SceneShell (which starts at y=140px):
// 140 + 250 = 390px from canvas top -> strictly > 360px, ZERO overlap with top: 220px captions!
const TOP_CLEARANCE = 250;

// 29 Whisper-ready Arabic captions (3–5 words/capsule, 100% verbatim script match)
const CAPTIONS: CaptionCue[] = [
  {
    startSec: 0.27,
    endSec: 2.72,
    text: "يمكنك اليوم بناء تطبيق كامل",
    highlight: "تطبيق",
  },
  {
    startSec: 2.72,
    endSec: 5.17,
    text: "بالذكاء الاصطناعي خلال ساعة...",
    highlight: "ساعة",
    accent: "orange",
  },
  {
    startSec: 5.66,
    endSec: 7.95,
    text: "لكن، لماذا ينهار فجأة",
    highlight: "ينهار فجأة",
    words: [
      { word: "لكن،", startSec: 5.66, endSec: 6.12 },
      { word: "لماذا", startSec: 6.4, endSec: 6.88 },
      { word: "ينهار", startSec: 6.88, endSec: 7.42 },
      { word: "فجأة", startSec: 7.42, endSec: 7.95 },
    ],
  },
  {
    startSec: 7.95,
    endSec: 10.16,
    text: "عندما يبدأ مئات الأشخاص باستخدامه؟",
    highlight: "مئات",
  },
  {
    startSec: 10.75,
    endSec: 12.25,
    text: "هنا تظهر المشكلة التي",
    highlight: "المشكلة",
  },
  {
    startSec: 12.25,
    endSec: 13.96,
    text: "لا تراها في البداية.",
    highlight: "البداية",
  },
  {
    startSec: 14.99,
    endSec: 17.49,
    text: "واجهة جميلة، وأزرار تعمل،",
    highlight: "جميلة",
    words: [
      { word: "واجهة", startSec: 14.99, endSec: 15.5 },
      { word: "جميلة،", startSec: 15.5, endSec: 16.05 },
      { word: "وأزرار", startSec: 16.39, endSec: 16.94 },
      { word: "تعمل،", startSec: 16.94, endSec: 17.49 },
    ],
  },
  {
    startSec: 17.89,
    endSec: 19.5,
    text: "وتجربة تبدو مثالية...",
    highlight: "مثالية",
  },
  {
    startSec: 20.1,
    endSec: 22.09,
    text: "لكن خلف هذه الواجهة",
    highlight: "خلف",
    words: [
      { word: "لكن", startSec: 20.1, endSec: 20.56 },
      { word: "خلف", startSec: 20.99, endSec: 21.35 },
      { word: "هذه", startSec: 21.35, endSec: 21.66 },
      { word: "الواجهة", startSec: 21.66, endSec: 22.09 },
    ],
  },
  {
    startSec: 22.54,
    endSec: 24.1,
    text: "قد تختبئ ثغرات أمنية،",
    highlight: "ثغرات أمنية",
  },
  {
    startSec: 24.61,
    endSec: 26.57,
    text: "وقاعدة بيانات غير منظمة،",
    highlight: "غير منظمة",
  },
  {
    startSec: 27.06,
    endSec: 29.22,
    text: "وكود يصعب تطويره وصيانته.",
    highlight: "تطويره وصيانته",
  },
  {
    startSec: 29.99,
    endSec: 31.47,
    text: "ومع أول ضغط حقيقي،",
    highlight: "ضغط حقيقي",
  },
  {
    startSec: 31.96,
    endSec: 34.21,
    text: "تبدأ الأعطال، وتضيع البيانات،",
    highlight: "الأعطال البيانات",
    words: [
      { word: "تبدأ", startSec: 31.96, endSec: 32.35 },
      { word: "الأعطال،", startSec: 32.35, endSec: 32.78 },
      { word: "وتضيع", startSec: 33.17, endSec: 33.66 },
      { word: "البيانات،", startSec: 33.66, endSec: 34.21 },
    ],
  },
  {
    startSec: 34.68,
    endSec: 36.85,
    text: "ويتحول مشروعك من فرصة واعدة",
    highlight: "فرصة واعدة",
  },
  {
    startSec: 36.85,
    endSec: 38.29,
    text: "إلى مشكلة مكلفة.",
    highlight: "مشكلة مكلفة",
  },
  {
    startSec: 39.18,
    endSec: 41.03,
    text: "الحقيقة أن بناء التطبيق",
    highlight: "التطبيق",
  },
  {
    startSec: 41.13,
    endSec: 42.17,
    text: "ليس هو التحدي...",
    highlight: "التحدي",
  },
  {
    startSec: 42.4,
    endSec: 44.37,
    text: "التحدي أن تبني تطبيقاً",
    highlight: "تبني",
  },
  {
    startSec: 44.48,
    endSec: 45.7,
    text: "يستحق أن يكبر.",
    highlight: "يكبر",
  },
  {
    startSec: 46.46,
    endSec: 48.61,
    text: "الذكاء الاصطناعي يمنحك السرعة،",
    highlight: "السرعة",
  },
  {
    startSec: 49.08,
    endSec: 51.6,
    text: "والهندسة البرمجية تمنحك الأساس.",
    highlight: "الأساس",
    words: [
      { word: "والهندسة", startSec: 49.08, endSec: 49.68 },
      { word: "البرمجية", startSec: 49.68, endSec: 50.28 },
      { word: "تمنحك", startSec: 50.52, endSec: 51.05 },
      { word: "الأساس.", startSec: 51.05, endSec: 51.6 },
    ],
  },
  {
    startSec: 52.47,
    endSec: 54.65,
    text: "في كيان، لا نبني لك",
    highlight: "كيان",
    words: [
      { word: "في", startSec: 52.47, endSec: 52.8 },
      { word: "كيان،", startSec: 52.8, endSec: 53.22 },
      { word: "لا", startSec: 53.49, endSec: 53.78 },
      { word: "نبني", startSec: 53.78, endSec: 54.22 },
      { word: "لك", startSec: 54.22, endSec: 54.65 },
    ],
  },
  {
    startSec: 54.65,
    endSec: 56.02,
    text: "مجرد تطبيق يعمل اليوم،",
    highlight: "اليوم",
  },
  {
    startSec: 56.22,
    endSec: 57.95,
    text: "بل نبني منتجاً رقمياً",
    highlight: "منتجاً رقمياً",
  },
  {
    startSec: 57.95,
    endSec: 59.46,
    text: "مستعداً للنمو غداً.",
    highlight: "للنمو غداً",
  },
  {
    startSec: 59.94,
    endSec: 61.59,
    text: "احفظ هذا الفيديو، وتذكّر:",
    highlight: "احفظ",
    words: [
      { word: "احفظ", startSec: 59.94, endSec: 60.26 },
      { word: "هذا", startSec: 60.26, endSec: 60.5 },
      { word: "الفيديو،", startSec: 60.5, endSec: 60.82 },
      { word: "وتذكّر:", startSec: 61.04, endSec: 61.59 },
    ],
  },
  {
    startSec: 61.79,
    endSec: 63.73,
    text: "لا تبنِ مشروعاً يعمل فقط...",
    highlight: "يعمل فقط",
  },
  {
    startSec: 64.02,
    endSec: 66.14,
    text: "ابنِ مشروعاً يصمد وينمو.",
    highlight: "يصمد وينمو",
    words: [
      { word: "ابنِ", startSec: 64.02, endSec: 64.48 },
      { word: "مشروعاً", startSec: 64.48, endSec: 65.05 },
      { word: "يصمد", startSec: 65.05, endSec: 65.52 },
      { word: "وينمو.", startSec: 65.72, endSec: 66.14 },
    ],
  },
];

/* ============================================================================
 * CHAPTER 1 — HookKinetic + Live Escalating Users Counter (0.00s – 14.50s)
 * ========================================================================== */
const HookUsersCrashScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  // Voiceover beats (scene starts at 0.00s)
  const fTitle = Math.round(fps * 0.14);
  const fCounter = Math.round(fps * 5.65); // "لكن،"
  const fCrash = Math.round(fps * 7.15); // "ينهار فجأة"
  const fTease = Math.round(fps * 10.75); // "هنا تظهر المشكلة..."

  const isCrashed = frame >= fCrash;

  const badgeSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });
  const titleSp = spring({
    frame: Math.max(0, frame - fTitle),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const counterSp = spring({
    frame: Math.max(0, frame - fCounter),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const crashSp = spring({
    frame: Math.max(0, frame - fCrash),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const teaseSp = spring({
    frame: Math.max(0, frame - fTease),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  // Escalating user count: 10 -> 100+ -> 340+
  const users =
    frame < fCounter
      ? 10
      : Math.round(
          interpolate(
            frame,
            [fCounter, fCrash, fCrash + Math.round(fps * 2.2)],
            [10, 128, 340],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        );

  const loadPct =
    frame < fCounter
      ? 14
      : Math.round(
          interpolate(
            frame,
            [fCounter, fCrash - 3, fCrash + 6],
            [18, 72, 99],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        );

  // Micro-shake right on crash impact (decays smoothly within 0.45s)
  const crashElapsed = Math.max(0, frame - fCrash);
  const shakeDecay =
    isCrashed && crashElapsed < 14 ? Math.exp(-crashElapsed * 0.25) : 0;
  const shakeX = Math.sin(crashElapsed * 2.7) * 10 * shakeDecay;
  const shakeY = Math.cos(crashElapsed * 3.1) * 6 * shakeDecay;

  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sheenCycle = (((t - 0.3) % 2.0) + 2.0) % 2.0;
  const sheenX = interpolate(sheenCycle, [0, 0.72], [-140, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const accentHex = isCrashed ? KAYAN_COLORS.error : KAYAN_COLORS.purple;

  return (
    <SceneShell theme="dark" accentHex={accentHex} enableCameraZoom={false}>
      <div
        className="flex h-full w-full flex-col items-center justify-between text-center"
        style={{
          paddingTop: TOP_CLEARANCE,
          paddingBottom: 24,
          transform: `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
        }}
      >
        {/* Top Kinetic Header */}
        <div className="flex w-full flex-col items-center gap-5">
          <div
            style={{
              opacity: Math.min(1, frame / 8),
              transform: `translate3d(0, ${((1 - badgeSp) * -22).toFixed(1)}px, 0)`,
            }}
          >
            <StepBadgePill stepBadge="01" stepLabel="الصدمة" theme="dark" />
          </div>

          {/* Specular Badge */}
          <div
            dir="ltr"
            className="relative inline-flex items-center gap-3 overflow-hidden rounded-full px-8 py-2.5"
            style={{
              opacity: Math.min(1, frame / 10),
              transform: `scale(${(0.86 + 0.14 * badgeSp).toFixed(4)})`,
              background: isCrashed
                ? "rgba(244, 63, 94, 0.18)"
                : "linear-gradient(135deg, rgba(108,58,237,0.24) 0%, rgba(225,75,34,0.20) 100%)",
              border: isCrashed
                ? "2px solid rgba(244, 63, 94, 0.75)"
                : "2px solid rgba(157, 107, 255, 0.62)",
              boxShadow: isCrashed
                ? "0 14px 40px rgba(244, 63, 94, 0.38)"
                : "0 14px 40px rgba(108, 58, 237, 0.34)",
            }}
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full"
              style={{
                background: isCrashed
                  ? KAYAN_COLORS.error
                  : KAYAN_COLORS.orange,
                boxShadow: isCrashed
                  ? `0 0 16px ${KAYAN_COLORS.error}`
                  : `0 0 16px ${KAYAN_COLORS.orangeHi}`,
              }}
            />
            <span
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
              }}
            >
              {isCrashed ? "ALERT · SYSTEM CRASH" : "AI BUILD · 60 MIN"}
            </span>
            <span
              className="pointer-events-none absolute inset-y-0 w-24"
              style={{
                background:
                  "linear-gradient(108deg, transparent, rgba(255,255,255,0.42), transparent)",
                transform: `translateX(${sheenX}%) skewX(-18deg)`,
              }}
            />
          </div>

          {/* 3D Layered Arabic Headline */}
          <h1
            className="m-0 inline-flex items-center justify-center gap-4"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 102,
              fontWeight: 900,
              lineHeight: 1.24,
              color: "#FFFFFF",
              opacity: interpolate(frame, [fTitle, fTitle + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${((1 - titleSp) * 40).toFixed(1)}px, 0) scale(${(0.9 + 0.1 * titleSp).toFixed(4)})`,
              textShadow: isCrashed
                ? "0 2px 0 #881337, 0 6px 0 #4C0519, 0 22px 54px rgba(244,63,94,0.55)"
                : "0 2px 0 #312E81, 0 5px 0 #1E1B4B, 0 9px 0 #0F172A, 0 22px 54px rgba(0,0,0,0.85)",
            }}
          >
            <span>تطبيق في ساعة</span>
            <AnimatedIcon
              icon={Zap}
              tone={isCrashed ? "danger" : "brand"}
              theme="dark"
              size={58}
              capsule
              glow
              startFrame={fTitle}
            />
          </h1>
        </div>

        {/* Live Escalating Users Counter Card (Progressive Reveal at 5.65s) */}
        <div
          className="flex w-full flex-col gap-5 rounded-[32px] px-9 py-8"
          style={{
            opacity: interpolate(frame, [fCounter, fCounter + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - counterSp) * 48).toFixed(1)}px, 0) scale(${(0.92 + 0.08 * counterSp).toFixed(4)})`,
            background: isCrashed
              ? "linear-gradient(155deg, rgba(244,63,94,0.22) 0%, rgba(15,20,25,0.96) 62%)"
              : "linear-gradient(155deg, rgba(108,58,237,0.18) 0%, rgba(15,20,25,0.94) 62%)",
            border: isCrashed
              ? `2.5px solid ${KAYAN_COLORS.error}`
              : `2px solid ${KAYAN_COLORS.purpleHi}88`,
            boxShadow: isCrashed
              ? "0 26px 76px rgba(244, 63, 94, 0.36)"
              : "0 24px 66px rgba(108, 58, 237, 0.28)",
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 38,
                fontWeight: 800,
                color: "rgba(255,255,255,0.9)",
              }}
            >
              مستخدمون نشطون
            </span>
            <span
              dir="ltr"
              className="rounded-full px-5 py-1.5"
              style={{
                background: isCrashed
                  ? KAYAN_COLORS.error
                  : "rgba(34, 197, 94, 0.18)",
                border: isCrashed
                  ? "1.5px solid #FDA4AF"
                  : "1.5px solid #22C55E",
                color: isCrashed ? "#FFFFFF" : "#86EFAC",
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 25,
                fontWeight: 900,
              }}
            >
              {isCrashed ? "503 CRASH ✕" : "ONLINE ●"}
            </span>
          </div>

          {/* Big Animated Counter + Crash Badge */}
          <div className="flex items-center justify-between gap-6">
            <div
              dir="ltr"
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 112,
                fontWeight: 900,
                lineHeight: 1.0,
                color: isCrashed ? "#FDA4AF" : "#FFFFFF",
                textShadow: isCrashed
                  ? "0 0 38px rgba(244,63,94,0.85)"
                  : "0 0 32px rgba(108,58,237,0.65)",
              }}
            >
              {users >= 100 ? `${users}+` : users}
            </div>

            {isCrashed ? (
              <div
                className="rounded-[22px] px-7 py-4 text-white"
                style={{
                  background: `linear-gradient(135deg, ${KAYAN_COLORS.error} 0%, #BE123C 100%)`,
                  boxShadow: "0 16px 40px rgba(244, 63, 94, 0.55)",
                  transform: `scale(${(0.75 + 0.25 * crashSp).toFixed(4)})`,
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 44,
                  fontWeight: 900,
                }}
              >
                انهيار مفاجئ!
              </div>
            ) : (
              <div
                className="rounded-[22px] px-6 py-3"
                style={{
                  background: "rgba(34, 197, 94, 0.14)",
                  border: "1.5px solid rgba(34, 197, 94, 0.55)",
                  color: "#86EFAC",
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 36,
                  fontWeight: 800,
                }}
              >
                ضغط متصاعد ↑
              </div>
            )}
          </div>

          {/* Animated Load Bar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 28,
                  fontWeight: 700,
                  color: KAYAN_COLORS.muted,
                }}
              >
                استهلاك الخادم
              </span>
              <span
                dir="ltr"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 28,
                  fontWeight: 800,
                  color: isCrashed ? "#FDA4AF" : "#C4B5FD",
                }}
              >
                {loadPct}%
              </span>
            </div>
            <div
              className="h-5 w-full overflow-hidden rounded-full"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${loadPct}%`,
                  background: isCrashed
                    ? `linear-gradient(90deg, ${KAYAN_COLORS.orange}, ${KAYAN_COLORS.error})`
                    : `linear-gradient(90deg, ${KAYAN_COLORS.purple}, ${KAYAN_COLORS.info})`,
                  boxShadow: isCrashed
                    ? `0 0 24px ${KAYAN_COLORS.error}`
                    : `0 0 20px ${KAYAN_COLORS.purple}`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Tease Pill (appears at 10.75s: "هنا تظهر المشكلة التي لا تراها في البداية.") */}
        <div
          className="inline-flex items-center gap-4 rounded-full px-9 py-3.5"
          style={{
            opacity: interpolate(frame, [fTease, fTease + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - teaseSp) * 24).toFixed(1)}px, 0)`,
            background: "rgba(15, 20, 25, 0.90)",
            border: "2px solid rgba(244, 63, 94, 0.60)",
            boxShadow: "0 14px 36px rgba(244, 63, 94, 0.24)",
          }}
        >
          <span
            className="h-3.5 w-3.5 rounded-full"
            style={{
              background: KAYAN_COLORS.error,
              boxShadow: `0 0 16px ${KAYAN_COLORS.error}`,
            }}
          />
          <span
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 38,
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            المشكلة الخفية...
          </span>
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================================
 * CHAPTER 2A — SplitCompare: Surface UI vs Hidden Flaws (14.50s – 29.60s)
 * ========================================================================== */
const SurfaceVsHiddenScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene global start = 14.50s -> local timestamps match exact voiceover beats!
  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });

  const fGreenPanel = Math.round(fps * 0.15); // 14.65s
  const greenPoints = [
    { text: "واجهة جميلة", startF: Math.round(fps * 0.49) }, // 14.99s
    { text: "أزرار تعمل", startF: Math.round(fps * 1.89) }, // 16.39s
    { text: "تجربة مثالية", startF: Math.round(fps * 3.39) }, // 17.89s
  ];

  const fDiv = Math.round(fps * 5.6); // 20.10s ("لكن خلف هذه الواجهة")
  const fRedPanel = Math.round(fps * 5.85); // 20.35s
  const redWarnings = [
    { text: "ثغرات أمنية", tag: "SEC", startF: Math.round(fps * 8.04) }, // 22.54s
    { text: "بيانات غير منظمة", tag: "DB", startF: Math.round(fps * 10.11) }, // 24.61s
    { text: "كود يصعب صيانته", tag: "CODE", startF: Math.round(fps * 12.56) }, // 27.06s
  ];

  const greenSp = spring({
    frame: Math.max(0, frame - fGreenPanel),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const divU = interpolate(frame, [fDiv, fDiv + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const vsSp = spring({
    frame: Math.max(0, frame - (fDiv + 2)),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const redSp = spring({
    frame: Math.max(0, frame - fRedPanel),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  // Gently dim the green surface card once "behind the scenes" reveals
  const greenDim = interpolate(frame, [fRedPanel + 6, fRedPanel + 20], [1, 0.62], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneShell theme="dark" accentHex={KAYAN_COLORS.error}>
      <div
        className="flex h-full w-full flex-col items-center justify-between"
        style={{ paddingTop: TOP_CLEARANCE, paddingBottom: 20 }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={{
            opacity: Math.min(1, frame / 10),
            transform: `translate3d(0, ${((1 - headSp) * -22).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill stepBadge="02" stepLabel="خلف الكواليس" theme="dark" />
          <h2
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 70,
              fontWeight: 900,
              lineHeight: 1.18,
              color: "#FFFFFF",
            }}
          >
            المظهر مقابل الواقع
          </h2>
        </div>

        {/* Comparison Arena */}
        <div className="mt-4 flex w-full flex-1 flex-col justify-between gap-4">
          {/* TOP PANEL: Green "الواجهة المثالية" */}
          <div
            className="flex flex-1 flex-col justify-between rounded-[28px] px-8 py-6"
            style={{
              opacity:
                interpolate(frame, [fGreenPanel, fGreenPanel + 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }) * greenDim,
              transform: `translate3d(${((1 - greenSp) * 60).toFixed(1)}px, 0, 0)`,
              background:
                "linear-gradient(155deg, rgba(34,197,94,0.18) 0%, rgba(15,20,25,0.94) 58%)",
              border: `2px solid ${KAYAN_COLORS.success}CC`,
              boxShadow: "0 20px 56px rgba(34, 197, 94, 0.18)",
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span
                  className="inline-flex h-[50px] w-[50px] items-center justify-center rounded-2xl text-white"
                  style={{
                    background: KAYAN_COLORS.success,
                    boxShadow: `0 0 22px ${KAYAN_COLORS.success}88`,
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 28,
                    fontWeight: 900,
                  }}
                >
                  ✓
                </span>
                <span
                  style={{
                    fontFamily: KAYAN_FONTS.display,
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  الواجهة المثالية
                </span>
              </div>
              <span
                dir="ltr"
                className="rounded-full px-5 py-1.5"
                style={{
                  background: "rgba(34,197,94,0.18)",
                  border: "1.5px solid #22C55E",
                  color: "#86EFAC",
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 24,
                  fontWeight: 800,
                }}
              >
                UI READY ✓
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-3">
              {greenPoints.map((pt, idx) => {
                const pSp = spring({
                  frame: Math.max(0, frame - pt.startF),
                  fps,
                  config: KAYAN_SPRINGS.snappy,
                });
                const pOp = interpolate(frame, [pt.startF, pt.startF + 7], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-2xl px-5 py-3"
                    style={{
                      opacity: pOp,
                      transform: `translate3d(${((1 - pSp) * 28).toFixed(1)}px, 0, 0)`,
                      background: "rgba(255, 255, 255, 0.05)",
                    }}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          background: KAYAN_COLORS.success,
                          boxShadow: `0 0 12px ${KAYAN_COLORS.success}`,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: KAYAN_FONTS.display,
                          fontSize: 36,
                          fontWeight: 800,
                          color: "#FFFFFF",
                        }}
                      >
                        {pt.text}
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 22,
                        fontWeight: 800,
                        color: "#86EFAC",
                      }}
                    >
                      OK
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Animated Laser Divider */}
          <div className="relative flex h-[48px] w-full items-center justify-center">
            <div
              className="absolute inset-x-0 h-1 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${KAYAN_COLORS.success} 0%, ${KAYAN_COLORS.purple} 50%, ${KAYAN_COLORS.error} 100%)`,
                boxShadow: "0 0 22px rgba(244, 63, 94, 0.55)",
                opacity: divU,
                transform: `scaleX(${divU.toFixed(4)})`,
              }}
            />
            <div
              className="relative z-10 flex h-[48px] items-center justify-center gap-2.5 rounded-full px-6"
              style={{
                background: KAYAN_COLORS.dark,
                border: `2px solid ${KAYAN_COLORS.error}`,
                color: "#FDA4AF",
                fontFamily: KAYAN_FONTS.display,
                fontSize: 26,
                fontWeight: 900,
                boxShadow: "0 0 26px rgba(244, 63, 94, 0.45)",
                opacity: divU,
                transform: `scale(${(0.6 + 0.4 * vsSp).toFixed(4)})`,
              }}
            >
              <span>خلف الواجهة</span>
              <AnimatedIcon
                icon={AlertTriangle}
                tone="danger"
                theme="dark"
                size={22}
                capsule={false}
                glow={false}
                pulse={false}
                sheen={false}
                startFrame={fDiv}
              />
            </div>
          </div>

          {/* BOTTOM PANEL: Red "خلف الواجهة" (3 voiceover-synced warnings) */}
          <div
            className="flex flex-1 flex-col justify-between rounded-[28px] px-8 py-6"
            style={{
              opacity: interpolate(frame, [fRedPanel, fRedPanel + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(${((1 - redSp) * -60).toFixed(1)}px, 0, 0)`,
              background:
                "linear-gradient(155deg, rgba(244,63,94,0.22) 0%, rgba(15,20,25,0.96) 58%)",
              border: `2.5px solid ${KAYAN_COLORS.error}`,
              boxShadow: "0 24px 66px rgba(244, 63, 94, 0.28)",
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span
                  className="inline-flex h-[50px] w-[50px] items-center justify-center rounded-2xl text-white"
                  style={{
                    background: KAYAN_COLORS.error,
                    boxShadow: `0 0 22px ${KAYAN_COLORS.error}99`,
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 28,
                    fontWeight: 900,
                  }}
                >
                  ✕
                </span>
                <span
                  style={{
                    fontFamily: KAYAN_FONTS.display,
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  خلف الواجهة
                </span>
              </div>
              <span
                dir="ltr"
                className="rounded-full px-5 py-1.5"
                style={{
                  background: "rgba(244,63,94,0.22)",
                  border: `1.5px solid ${KAYAN_COLORS.error}`,
                  color: "#FDA4AF",
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 24,
                  fontWeight: 800,
                }}
              >
                3 RISKS ✕
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-3">
              {redWarnings.map((w, idx) => {
                const wSp = spring({
                  frame: Math.max(0, frame - w.startF),
                  fps,
                  config: KAYAN_SPRINGS.bouncy,
                });
                const wOp = interpolate(frame, [w.startF, w.startF + 7], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-2xl px-5 py-3"
                    style={{
                      opacity: wOp,
                      transform: `translate3d(${((1 - wSp) * -32).toFixed(1)}px, 0, 0) scale(${(0.95 + 0.05 * wSp).toFixed(4)})`,
                      background: "rgba(244, 63, 94, 0.14)",
                      border: "1.5px solid rgba(244, 63, 94, 0.45)",
                    }}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white"
                        style={{
                          background: KAYAN_COLORS.error,
                          fontFamily: KAYAN_FONTS.mono,
                          fontSize: 19,
                          fontWeight: 900,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span
                        style={{
                          fontFamily: KAYAN_FONTS.display,
                          fontSize: 36,
                          fontWeight: 900,
                          color: "#FFFFFF",
                        }}
                      >
                        {w.text}
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      className="rounded-lg px-3 py-1"
                      style={{
                        background: "rgba(244, 63, 94, 0.25)",
                        color: "#FDA4AF",
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 20,
                        fontWeight: 800,
                      }}
                    >
                      {w.tag}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================================
 * CHAPTER 2B — CodeLive + Real Load Crash Terminal (29.60s – 38.70s)
 * ========================================================================== */
const CrashTerminalScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene global start = 29.60s
  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });
  const winSp = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const codeLines = [
    "// Traffic spike: 500 req/s",
    "async function checkout(req) {",
    "  await db.rawWrite(req.body);",
    "  return res.status(500);",
    "}",
  ];

  // Exact voiceover-synced crash indicators
  const crashItems = [
    {
      badge: "500 ERROR",
      label: "أعطال متتالية",
      startF: Math.round(fps * 2.36), // 31.96s ("تبدأ الأعطال")
    },
    {
      badge: "DATA LOSS",
      label: "فقدان بيانات",
      startF: Math.round(fps * 3.57), // 33.17s ("وتضيع البيانات")
    },
    {
      badge: "HIGH COST",
      label: "إعادة بناء مكلفة",
      startF: Math.round(fps * 6.85), // 36.45s ("مشكلة مكلفة")
    },
  ];

  const fTerm = Math.round(fps * 2.1);
  const termSp = spring({
    frame: Math.max(0, frame - fTerm),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  return (
    <SceneShell theme="dark" accentHex={KAYAN_COLORS.error}>
      <div
        className="flex h-full w-full flex-col items-center justify-between"
        style={{ paddingTop: TOP_CLEARANCE, paddingBottom: 20 }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={{
            opacity: Math.min(1, frame / 10),
            transform: `translate3d(0, ${((1 - headSp) * -22).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill stepBadge="02" stepLabel="الضغط الحقيقي" theme="dark" />
          <h2
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 70,
              fontWeight: 900,
              lineHeight: 1.18,
              color: "#FFFFFF",
            }}
          >
            أول ضغط حقيقي
          </h2>
        </div>

        {/* Code Editor Window */}
        <div
          dir="ltr"
          className="mt-4 flex w-full flex-col overflow-hidden rounded-[26px]"
          style={{
            background: "#0D1117",
            border: "2px solid rgba(244, 63, 94, 0.48)",
            boxShadow:
              "0 24px 66px rgba(0, 0, 0, 0.80), 0 0 36px rgba(244, 63, 94, 0.18)",
            opacity: Math.min(1, frame / 8),
            transform: `translate3d(0, ${((1 - winSp) * 28).toFixed(1)}px, 0)`,
          }}
        >
          <div
            className="flex h-[52px] items-center justify-between px-6"
            style={{
              background: "rgba(255, 255, 255, 0.04)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-full bg-[#F43F5E]" />
              <span className="h-3.5 w-3.5 rounded-full bg-[#F59E0B]" />
              <span className="h-3.5 w-3.5 rounded-full bg-[#22C55E]" />
              <span
                className="ml-3 text-slate-300"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 21,
                  fontWeight: 700,
                }}
              >
                server-load.ts
              </span>
            </div>
            <span
              className="rounded-full px-4 py-0.5"
              style={{
                background: "rgba(244, 63, 94, 0.22)",
                border: "1px solid rgba(244, 63, 94, 0.65)",
                color: "#FDA4AF",
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              500 REQ/S
            </span>
          </div>

          <div className="flex flex-col gap-2 px-6 py-5">
            {codeLines.map((line, idx) => {
              const lStart = 6 + idx * 10;
              const lOp = interpolate(frame, [lStart, lStart + 6], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const isDangerLine = idx === 3;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-4 rounded-xl px-3 py-1"
                  style={{
                    opacity: lOp,
                    background: isDangerLine
                      ? "rgba(244, 63, 94, 0.20)"
                      : "transparent",
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 26,
                    fontWeight: 600,
                    color: isDangerLine
                      ? "#FDA4AF"
                      : idx === 0
                        ? "#64748B"
                        : "#E2E8F0",
                    whiteSpace: "pre",
                  }}
                >
                  <span className="w-6 select-none text-right text-slate-600">
                    {idx + 1}
                  </span>
                  <span>{line}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Red Alert Terminal with 3 Voiceover-Synced Crash Indicators */}
        <div
          className="mt-4 flex w-full flex-1 flex-col justify-between gap-3 rounded-[28px] px-7 py-6"
          style={{
            background:
              "linear-gradient(155deg, rgba(244,63,94,0.20) 0%, #090D14 58%)",
            border: `2.5px solid ${KAYAN_COLORS.error}`,
            boxShadow: "0 22px 62px rgba(244, 63, 94, 0.28)",
            opacity: interpolate(frame, [fTerm, fTerm + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - termSp) * 28).toFixed(1)}px, 0)`,
          }}
        >
          <div dir="ltr" className="flex items-center justify-between gap-4">
            <span
              className="text-slate-300"
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 23,
                fontWeight: 700,
              }}
            >
              $ load-test --users 500
            </span>
            <span
              className="rounded-full px-4 py-1 text-white"
              style={{
                background: KAYAN_COLORS.error,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              FAILED ✕
            </span>
          </div>

          <div className="flex flex-col gap-3.5">
            {crashItems.map((item, idx) => {
              const cSp = spring({
                frame: Math.max(0, frame - item.startF),
                fps,
                config: KAYAN_SPRINGS.bouncy,
              });
              const cOp = interpolate(
                frame,
                [item.startF, item.startF + 7],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              return (
                <div
                  key={idx}
                  dir="rtl"
                  className="flex items-center justify-between rounded-2xl px-6 py-4"
                  style={{
                    opacity: cOp,
                    transform: `translate3d(${((1 - cSp) * -32).toFixed(1)}px, 0, 0) scale(${(0.94 + 0.06 * cSp).toFixed(4)})`,
                    background: "rgba(244, 63, 94, 0.16)",
                    border: "1.5px solid rgba(244, 63, 94, 0.55)",
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                      style={{
                        background: KAYAN_COLORS.error,
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 22,
                        fontWeight: 900,
                      }}
                    >
                      !
                    </span>
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 38,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    className="rounded-xl px-4 py-1.5"
                    style={{
                      background: "rgba(244, 63, 94, 0.28)",
                      border: "1px solid #FB7185",
                      color: "#FFE4E6",
                      fontFamily: KAYAN_FONTS.mono,
                      fontSize: 22,
                      fontWeight: 900,
                    }}
                  >
                    {item.badge}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================================
 * CHAPTER 3B — Engineering Equation on Crisp Light Theme (46.10s – 60.00s)
 * ========================================================================== */
const EngineeringFormulaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Scene global start = 46.10s
  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });

  const fAi = Math.round(fps * 0.36); // 46.46s ("الذكاء الاصطناعي يمنحك السرعة")
  const fPlus = Math.round(fps * 2.65); // 48.75s
  const fEng = Math.round(fps * 2.98); // 49.08s ("والهندسة البرمجية تمنحك الأساس")
  const fArrow = Math.round(fps * 6.37); // 52.47s ("في كيان...")
  const fKayan = Math.round(fps * 7.2); // 53.30s
  const fGrowthPeak = Math.round(fps * 10.12); // 56.22s ("بل نبني منتجاً رقمياً مستعداً للنمو غداً")

  const aiSp = spring({
    frame: Math.max(0, frame - fAi),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const plusSp = spring({
    frame: Math.max(0, frame - fPlus),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const engSp = spring({
    frame: Math.max(0, frame - fEng),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const arrowSp = spring({
    frame: Math.max(0, frame - fArrow),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const kayanSp = spring({
    frame: Math.max(0, frame - fKayan),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const peakSp = spring({
    frame: Math.max(0, frame - fGrowthPeak),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  const isPeak = frame >= fGrowthPeak;

  return (
    <SceneShell theme="light" accentHex={KAYAN_COLORS.purple}>
      <div
        className="flex h-full w-full flex-col items-center justify-between"
        style={{ paddingTop: TOP_CLEARANCE, paddingBottom: 22 }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={{
            opacity: Math.min(1, frame / 10),
            transform: `translate3d(0, ${((1 - headSp) * -22).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill stepBadge="03" stepLabel="معادلة كيان" theme="light" />
          <h2
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 70,
              fontWeight: 900,
              lineHeight: 1.18,
              color: KAYAN_COLORS.lightInk,
            }}
          >
            المعادلة الهندسية
          </h2>
        </div>

        {/* 3-Stage Progressive Equation */}
        <div className="mt-4 flex w-full flex-1 flex-col items-center justify-center gap-5">
          {/* Card 1: الذكاء الاصطناعي = السرعة */}
          <div
            className="flex w-full items-center justify-between rounded-[28px] px-8 py-6"
            style={{
              opacity: interpolate(frame, [fAi, fAi + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(${((1 - aiSp) * 56).toFixed(1)}px, 0, 0)`,
              background: "#FFFFFF",
              border: `2.5px solid ${KAYAN_COLORS.purple}`,
              boxShadow: "0 18px 48px rgba(108, 58, 237, 0.14)",
            }}
          >
            <div className="flex flex-col gap-1">
              <span
                dir="ltr"
                className="inline-flex items-center justify-end gap-2"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 21,
                  fontWeight: 800,
                  color: KAYAN_COLORS.purple,
                  textAlign: "right",
                }}
              >
                <span>AI SPEED</span>
                <AnimatedIcon
                  icon={Zap}
                  tone="brand"
                  theme="light"
                  size={20}
                  capsule={false}
                  glow={false}
                  pulse={false}
                  sheen={false}
                  startFrame={fAi}
                />
              </span>
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 42,
                  fontWeight: 900,
                  color: KAYAN_COLORS.lightInk,
                }}
              >
                الذكاء الاصطناعي
              </span>
            </div>

            <div
              className="rounded-2xl px-7 py-3 text-white"
              style={{
                background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.purpleHi} 100%)`,
                boxShadow: "0 12px 28px rgba(108, 58, 237, 0.34)",
                fontFamily: KAYAN_FONTS.display,
                fontSize: 42,
                fontWeight: 900,
              }}
            >
              = السرعة
            </div>
          </div>

          {/* Plus Connector */}
          <div
            className="flex h-[56px] w-[56px] items-center justify-center rounded-full text-white"
            style={{
              opacity: interpolate(frame, [fPlus, fPlus + 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${(0.5 + 0.5 * plusSp).toFixed(4)})`,
              background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
              boxShadow: "0 10px 26px rgba(108, 58, 237, 0.32)",
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 38,
              fontWeight: 900,
            }}
          >
            +
          </div>

          {/* Card 2: الهندسة البرمجية = الأساس */}
          <div
            className="flex w-full items-center justify-between rounded-[28px] px-8 py-6"
            style={{
              opacity: interpolate(frame, [fEng, fEng + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(${((1 - engSp) * -56).toFixed(1)}px, 0, 0)`,
              background: "#FFFFFF",
              border: `2.5px solid ${KAYAN_COLORS.orange}`,
              boxShadow: "0 18px 48px rgba(225, 75, 34, 0.14)",
            }}
          >
            <div className="flex flex-col gap-1">
              <span
                dir="ltr"
                className="inline-flex items-center justify-end gap-2"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 21,
                  fontWeight: 800,
                  color: KAYAN_COLORS.orange,
                  textAlign: "right",
                }}
              >
                <span>ENGINEERING</span>
                <AnimatedIcon
                  icon={Layers}
                  tone="danger"
                  theme="light"
                  size={20}
                  color={KAYAN_COLORS.orange}
                  capsule={false}
                  glow={false}
                  pulse={false}
                  sheen={false}
                  startFrame={fEng}
                />
              </span>
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 42,
                  fontWeight: 900,
                  color: KAYAN_COLORS.lightInk,
                }}
              >
                الهندسة البرمجية
              </span>
            </div>

            <div
              className="rounded-2xl px-7 py-3 text-white"
              style={{
                background: `linear-gradient(135deg, ${KAYAN_COLORS.orange} 0%, ${KAYAN_COLORS.orangeHi} 100%)`,
                boxShadow: "0 12px 28px rgba(225, 75, 34, 0.34)",
                fontFamily: KAYAN_FONTS.display,
                fontSize: 42,
                fontWeight: 900,
              }}
            >
              = الأساس
            </div>
          </div>

          {/* Arrow Connector */}
          <div
            className="flex h-[54px] w-[54px] items-center justify-center rounded-full"
            style={{
              opacity: interpolate(frame, [fArrow, fArrow + 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${(0.55 + 0.45 * arrowSp).toFixed(4)})`,
              background: "#FFFFFF",
              border: `2.5px solid ${KAYAN_COLORS.success}`,
              color: KAYAN_COLORS.successDark,
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 34,
              fontWeight: 900,
              boxShadow: "0 10px 24px rgba(34, 197, 94, 0.22)",
            }}
          >
            ↓
          </div>

          {/* Card 3: KAYAN Hero Result Card */}
          <div
            className="flex w-full flex-col items-center gap-4 rounded-[32px] px-8 py-7 text-center text-white"
            style={{
              opacity: interpolate(frame, [fKayan, fKayan + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${((1 - kayanSp) * 40).toFixed(1)}px, 0) scale(${((0.94 + 0.06 * kayanSp) * (isPeak ? 1 + 0.03 * peakSp * (1 + Math.sin(t * 4) * 0.12) : 1)).toFixed(4)})`,
              background: `linear-gradient(135deg, #0F172A 0%, #1E1B4B 55%, ${KAYAN_COLORS.purple} 100%)`,
              border: isPeak
                ? `3px solid ${KAYAN_COLORS.success}`
                : `2.5px solid ${KAYAN_COLORS.purpleHi}`,
              boxShadow: isPeak
                ? "0 26px 70px rgba(34, 197, 94, 0.34), 0 0 0 5px rgba(34, 197, 94, 0.14)"
                : "0 22px 58px rgba(15, 23, 42, 0.24)",
            }}
          >
            <div className="flex items-center gap-4">
              <div
                className="overflow-hidden rounded-full"
                style={{
                  width: 68,
                  height: 68,
                  border: `2.5px solid ${KAYAN_COLORS.orangeHi}`,
                }}
              >
                <Img
                  src={staticFile(KAYAN_BRAND.badge)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <span
                dir="ltr"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: "0.14em",
                  color: "#FFFFFF",
                }}
              >
                {KAYAN_BRAND.domain}
              </span>
            </div>

            <div
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.25,
                color: "#FFFFFF",
              }}
            >
              منتج رقمي مستعد للنمو
            </div>

            <span
              dir="ltr"
              className="inline-flex items-center gap-2.5 rounded-full px-6 py-1.5"
              style={{
                background: "rgba(34, 197, 94, 0.22)",
                border: `1.5px solid ${KAYAN_COLORS.success}`,
                color: "#86EFAC",
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: KAYAN_COLORS.success }}
              />
              BUILT TO SCALE · READY FOR TOMORROW ✓
            </span>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================================
 * ROOT COMPOSITION — AiVsEngineeringReel
 * ========================================================================== */
export const AiVsEngineeringReel: React.FC = () => {
  const frame = useCurrentFrame();

  // Adaptive Dark/Light theme for top captions & 3px progress bar
  // Light during Chapter 3 (frames 1161..1800, switched at transition midpoints +5)
  const activeTheme: "dark" | "light" =
    frame >= SCENE_STARTS[3] + 5 && frame < SCENE_STARTS[5] + 5
      ? "light"
      : "dark";

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      <TransitionSeries>
        {/* Chapter 1: Shock + Live Users Counter (Dark · 0.00s – 14.50s) */}
        <TransitionSeries.Sequence durationInFrames={S[0]}>
          <HookUsersCrashScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* Chapter 2A: Surface UI vs Hidden Flaws (Dark · 14.50s – 29.60s) */}
        <TransitionSeries.Sequence durationInFrames={S[1]}>
          <SurfaceVsHiddenScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* Chapter 2B: Real Load Crash Terminal (Dark · 29.60s – 38.70s) */}
        <TransitionSeries.Sequence durationInFrames={S[2]}>
          <CrashTerminalScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* Chapter 3A: Dark -> Light Flip! Clean Architecture Flow (Light · 38.70s – 46.10s) */}
        <TransitionSeries.Sequence durationInFrames={S[3]}>
          <ArchitectureFlowScene
            theme="light"
            stepBadge="03"
            stepLabel="الحل الهندسي"
            title="تطبيق يستحق النمو"
            nodes={[
              {
                title: "أمان وصلاحيات",
                tag: "AUTH",
                accent: KAYAN_COLORS.purple,
              },
              {
                title: "بيانات منظمة",
                tag: "SCHEMA",
                accent: KAYAN_COLORS.info,
              },
              {
                title: "بنية قابلة للنمو",
                tag: "SCALE",
                accent: KAYAN_COLORS.orange,
              },
            ]}
            statusLabel="99.9% UPTIME · READY TO SCALE"
            topClearancePx={TOP_CLEARANCE}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* Chapter 3B: Engineering Formula + KAYAN Scale Card (Light · 46.10s – 60.00s) */}
        <TransitionSeries.Sequence durationInFrames={S[4]}>
          <EngineeringFormulaScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* Chapter 4: OutroBrandScene (Dark · 60.00s – 67.00s · 7.00s exact incl. 0.86s tail) */}
        <TransitionSeries.Sequence durationInFrames={S[5]}>
          <OutroBrandScene
            theme="dark"
            domain={KAYAN_BRAND.domain}
            tagline="ابنِ مشروعاً يصمد وينمو"
            subtext="الذكاء الاصطناعي للسرعة · الهندسة للأساس"
            ctaText="احفظ هذا الفيديو"
            handle={KAYAN_BRAND.handle}
            topClearancePx={190}
            logoSize={340}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Adaptive 3px Progress Bar */}
      <ProgressBar theme={activeTheme} />

      {/* Top Zero-Layout-Shift Word-by-Word Arabic Captions (top: 220px) */}
      <WordByWordCaption
        captions={CAPTIONS}
        position="top"
        theme={activeTheme}
      />

      {/* Unified Broadcast Master Audio Mix (Broadcast Vocal Priority, volume=1) */}
      <Audio
        src={staticFile("projects/ai-vs-engineering/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
