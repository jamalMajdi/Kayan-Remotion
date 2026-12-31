import React from "react";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { KAYAN_BRAND, KAYAN_COLORS } from "../../brand/tokens";
import { defineTimeline } from "../../brand/timeline";
import { ProgressBar } from "../../components/ProgressBar";
import {
  panelSlide,
  smartWhip,
  transitionTiming,
} from "../../components/cinema";
import {
  BeforeAfterScene,
  KineticStatementScene,
  OutroBrandScene,
} from "../../templates";

/**
 * KAYAN v3.0 Benchmark #1 — Tech Advertisement (`bench-tech-ad`)
 * Direction: `bold-advertising` (seed: "bench-ad-01")
 * Formula: (82 + 104 + 76) - (8 + 8) = 246 frames (8.20s @ 30 FPS)
 */
export const BENCH_TECH_AD_FPS = 30;

export const BENCH_TECH_AD_TIMELINE = defineTimeline({
  fps: BENCH_TECH_AD_FPS,
  scenes: [
    { id: "ad-hook", durationFrames: 82, audioProfile: "impact-hit" },
    { id: "ad-transform", durationFrames: 104, audioProfile: "music-only" },
    { id: "ad-outro", durationFrames: 76, audioProfile: "impact-hit" },
  ],
  transitions: [
    { durationFrames: 8, name: "smartWhip", sfx: "whoosh", sfxGain: 0.78 },
    { durationFrames: 8, name: "panelSlide", sfx: "whoosh", sfxGain: 0.74 },
  ],
  sfxCues: [
    { sceneId: "ad-hook", localFrame: 4, type: "hit", gain: 0.8 },
    { sceneId: "ad-transform", localFrame: 22, type: "riser", gain: 0.65 },
    { sceneId: "ad-transform", localFrame: 62, type: "success", gain: 0.82 },
    { sceneId: "ad-outro", localFrame: 12, type: "hit", gain: 0.84 },
  ],
});

export const BENCH_TECH_AD_DURATION_FRAMES =
  BENCH_TECH_AD_TIMELINE.totalFrames; // 246

export const BenchmarkTechAd: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = BENCH_TECH_AD_TIMELINE.sceneById;
  const tr = BENCH_TECH_AD_TIMELINE.transitions;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={s["ad-hook"].durationFrames}>
          <KineticStatementScene
            direction="bold-advertising"
            variationSeed="bench-ad-01"
            eyebrow="إعلان هندسي · KAYAN V3"
            indexNumber="01"
            align="center"
            accentBar={false}
            lines={["تطبيقك يستحق", "سرعة لا تنهار", "عند الذروة"]}
            highlightPhrase="لا تنهار"
            supportingCaption="هندسة برمجية عربية تحوّل فكرتك إلى منتج إنتاجي فائق الاستقرار"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={smartWhip({
            mode: "directional-wipe",
            direction: "from-right",
          })}
          timing={transitionTiming(fps, tr[0].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["ad-transform"].durationFrames}
        >
          <BeforeAfterScene
            direction="bold-advertising"
            variationSeed="bench-ad-01"
            stepBadge="02"
            stepLabel="التحول"
            title="قبل وبعد هندسة كيان"
            mode="reveal-wipe"
            wipeAxis="vertical"
            before={{
              label: "قبل",
              tag: "LEGACY BUILD",
              metric: "1.8s",
              headline: "تطبيق بطيء ومعرض للتوقف",
              points: [
                "تداخل عشوائي في الواجهات والحالة",
                "انهيار مفاجئ مع أول ضغط حقيقي",
                "صيانة مكلفة مع كل تحديث جديد",
              ],
            }}
            after={{
              label: "بعد كيان",
              tag: "KAYAN V3 ARCHITECTURE",
              metric: "140ms",
              headline: "استقرار وسرعة إنتاجية فائقة",
              points: [
                "معمارية معزولة ونظيفة بنسبة 100%",
                "ثبات 99.98% تحت الضغط العالي",
                "تحديثات آمنة وسريعة بلا أعطال",
              ],
            }}
            deltaBadge="+340% أسرع"
            resultSummary="قفزة فورية في السرعة وثقة المستخدم"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={panelSlide({ direction: "from-left" })}
          timing={transitionTiming(fps, tr[1].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["ad-outro"].durationFrames}
        >
          <OutroBrandScene
            theme="dark"
            mood="bold-advertising"
            domain={KAYAN_BRAND.domain}
            tagline="أطلق تطبيقك بمعيار كيان"
            underlinePhrase="بمعيار كيان"
            subtext="سرعة · أمان · جاهزية للتوسع"
            ctaText="ابدأ مشروعك الآن"
            handle={KAYAN_BRAND.handle}
            logoSize={300}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ProgressBar theme="dark" />
      <Audio
        src={staticFile("projects/bench-tech-ad/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
