import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { KAYAN_BRAND, KAYAN_COLORS } from "../brand/tokens";
import { ProgressBar } from "../components/ProgressBar";
import {
  WordByWordCaption,
  type CaptionCue,
} from "../components/WordByWordCaption";
import {
  ArchitectureFlowScene,
  CodeLiveScene,
  HookKineticScene,
  OutroBrandScene,
  SplitCompareScene,
  StatChartScene,
  VisualShowcaseScene,
} from "../templates";

/**
 * Exact 30 FPS TransitionSeries Duration Formula (ZERO black frames!):
 *   (30 + 32 + 30 + 32 + 30 + 32 + 30) - (6 * 6) = 216 - 36 = 180 frames (6.00s @ 30 FPS)
 */
export const SMOKE_FPS = 30;
export const SMOKE_DURATION_FRAMES = 180;

const T = 6;
const S = [30, 32, 30, 32, 30, 32, 30] as const;

// Compute global start frames for active theme detection
const STARTS = [
  0,
  24, // Scene 2: light
  50, // Scene 3: dark
  74, // Scene 4: light
  100, // Scene 5: dark
  124, // Scene 6: light
  150, // Scene 7: dark
] as const;

const SMOKE_CAPTIONS: CaptionCue[] = [
  { startSec: 0.05, endSec: 0.85, text: "استوديو كيان جاهز للإنتاج", highlight: "كيان" },
  { startSec: 0.90, endSec: 1.72, text: "مقارنة ذكية بتباين أبيض ناصع", highlight: "أبيض" },
  { startSec: 1.78, endSec: 2.55, text: "عرض واجهات حقيقية بلمسة 3D", highlight: "3D" },
  { startSec: 2.60, endSec: 3.42, text: "كود حي بنتائج فورية موثّقة", highlight: "فورية" },
  { startSec: 3.48, endSec: 4.25, text: "مخطط معماري ينبض بالبيانات", highlight: "معماري" },
  { startSec: 4.30, endSec: 5.08, text: "إحصاءات تصاعدية بأرقام حقيقية", highlight: "حقيقية" },
  { startSec: 5.14, endSec: 5.92, text: "تابعوا فريق كيان البرمجي", highlight: "كيان", accent: "orange" },
];

export const StudioTemplatesSmoke: React.FC = () => {
  const frame = useCurrentFrame();

  const activeTheme: "dark" | "light" =
    (frame >= STARTS[1] + 3 && frame < STARTS[2] + 3) ||
    (frame >= STARTS[3] + 3 && frame < STARTS[4] + 3) ||
    (frame >= STARTS[5] + 3 && frame < STARTS[6] + 3)
      ? "light"
      : "dark";

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      <TransitionSeries>
        {/* 1. HookKineticScene (Dark) */}
        <TransitionSeries.Sequence durationInFrames={S[0]}>
          <HookKineticScene
            theme="dark"
            stepBadge="01"
            stepLabel="الافتتاحية"
            badgeText="KAYAN REMOTION v1.0"
            headline={"ابنِ تطبيقك\nبأسلوب هندسي"}
            accentWord="بدون تعقيد"
            captionClearance
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* 2. SplitCompareScene (Light — Dark -> Light Flip!) */}
        <TransitionSeries.Sequence durationInFrames={S[1]}>
          <SplitCompareScene
            theme="light"
            stepBadge="02"
            stepLabel="المقارنة"
            title="الفرق في البنية"
            wrong={{
              label: "التنفيذ العشوائي",
              metric: "840ms",
              points: ["تداخل مهام بدون ترتيب", "صعوبة التوسّع لاحقاً"],
              note: "تكلفة صيانة مرتفعة",
            }}
            right={{
              label: "هندسة كيان",
              metric: "140ms ✓",
              points: ["مكونات معزولة وقابلة لإعادة الاستخدام", "توازي كامل وسرعة فائقة"],
              note: "أداء مستقر وجاهز للنمو",
            }}
            captionClearance
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* 3. VisualShowcaseScene (Dark) */}
        <TransitionSeries.Sequence durationInFrames={S[2]}>
          <VisualShowcaseScene
            theme="dark"
            stepBadge="03"
            stepLabel="الواجهات"
            title="لقطات تطبيقات حقيقية"
            items={[
              { label: "لوحة تحليلات كيان", tag: "DASHBOARD", accent: KAYAN_COLORS.purple },
              { label: "شعار وهوية كيان", tag: "BRAND UI", imagePath: KAYAN_BRAND.lockup, accent: KAYAN_COLORS.orange },
            ]}
            captionClearance
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* 4. CodeLiveScene (Light) */}
        <TransitionSeries.Sequence durationInFrames={S[3]}>
          <CodeLiveScene
            theme="light"
            stepBadge="04"
            stepLabel="الكود الحي"
            title="بناء حتمي بسطور نظيفة"
            filename="produce.ts"
            lang="TypeScript"
            lines={[
              "// KAYAN Production Lock v1.0",
              "export async function shipVideo() {",
              '  const audio = await buildMasterMix("reel");',
              '  return renderRemotion({ fps: 30, audio });',
              "}",
            ]}
            command="$ npm run produce -- --render"
            outputBadge="PASS ✓"
            outputText="✓ Zero clipping (-1.0 dBTP) · 0 TS errors"
            captionClearance
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* 5. ArchitectureFlowScene (Dark) */}
        <TransitionSeries.Sequence durationInFrames={S[4]}>
          <ArchitectureFlowScene
            theme="dark"
            stepBadge="05"
            stepLabel="المعمارية"
            title="مسار الإنتاج الذكي"
            nodes={[
              { title: "تحليل الصوت التلقائي", tag: "PROBE", accent: KAYAN_COLORS.purple },
              { title: "مزج البث الموحّد", tag: "MASTER MIX", accent: KAYAN_COLORS.info },
              { title: "رندر Remotion H.264", tag: "EXPORT", accent: KAYAN_COLORS.orange },
            ]}
            captionClearance
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* 6. StatChartScene (Light) */}
        <TransitionSeries.Sequence durationInFrames={S[5]}>
          <StatChartScene
            theme="light"
            stepBadge="06"
            stepLabel="النتائج"
            title="قفزة سرعة الإنتاج"
            toValue={82}
            prefix="+"
            suffix="%"
            metricLabel="تحسّن كفاءة الإخراج"
            bars={[
              { label: "يدوي", valueLabel: "25%", pct: 28, color: KAYAN_COLORS.error },
              { label: "قوالب", valueLabel: "64%", pct: 64, color: KAYAN_COLORS.purple },
              { label: "كيان v1.0", valueLabel: "96%", pct: 96, color: KAYAN_COLORS.success },
            ]}
            insight="تحديث صوتي خلال ثانيتين بدون إعادة رندر"
            captionClearance
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        {/* 7. OutroBrandScene (Dark) */}
        <TransitionSeries.Sequence durationInFrames={S[6]}>
          <OutroBrandScene
            theme="dark"
            tagline="استوديو كيان جاهز"
            ctaText="ابدأ مشروعك الآن"
            captionClearance
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Adaptive 3px Progress Bar */}
      <ProgressBar theme={activeTheme} />

      {/* Zero Layout Shift Word-by-Word Arabic Captions */}
      <WordByWordCaption
        captions={SMOKE_CAPTIONS}
        position="bottom"
        theme={activeTheme}
      />

      {/* Unified Pre-Mastered Broadcast Audio Track (volume=1, ZERO clipping) */}
      <Audio src={staticFile("projects/smoke/master_mix.wav")} volume={1} />
    </AbsoluteFill>
  );
};
