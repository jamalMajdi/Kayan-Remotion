import React from "react";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { defineTimeline } from "../../brand/timeline";
import { ProgressBar } from "../../components/ProgressBar";
import {
  clipWipe,
  panelSlide,
  transitionTiming,
} from "../../components/cinema";
import {
  KineticStatementScene,
  ProcessTimelineScene,
  StatChartScene,
} from "../../templates";

/**
 * KAYAN v3.0 Benchmark #4 — Data Storytelling (`bench-data-story`)
 * Direction: `editorial-minimal` (seed: "bench-data-04")
 * Formula: (78 + 106 + 98) - (8 + 8) = 266 frames (8.87s @ 30 FPS)
 */
export const BENCH_DATA_FPS = 30;

export const BENCH_DATA_TIMELINE = defineTimeline({
  fps: BENCH_DATA_FPS,
  scenes: [
    { id: "data-statement", durationFrames: 78, audioProfile: "tension-dip" },
    { id: "data-trend", durationFrames: 106, audioProfile: "music-only" },
    { id: "data-process", durationFrames: 98, audioProfile: "music-only" },
  ],
  transitions: [
    { durationFrames: 8, name: "clipWipe", sfx: "whoosh", sfxGain: 0.62 },
    { durationFrames: 8, name: "panelSlide", sfx: "whoosh", sfxGain: 0.64 },
  ],
  sfxCues: [
    { sceneId: "data-statement", localFrame: 6, type: "pop", gain: 0.58 },
    { sceneId: "data-trend", localFrame: 46, type: "success", gain: 0.72 },
    { sceneId: "data-process", localFrame: 20, type: "click", gain: 0.56 },
    { sceneId: "data-process", localFrame: 56, type: "pop", gain: 0.64 },
  ],
});

export const BENCH_DATA_DURATION_FRAMES = BENCH_DATA_TIMELINE.totalFrames; // 266

export const BenchmarkDataStory: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = BENCH_DATA_TIMELINE.sceneById;
  const tr = BENCH_DATA_TIMELINE.transitions;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: "#F5F4F0", overflow: "hidden" }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence
          durationInFrames={s["data-statement"].durationFrames}
        >
          <KineticStatementScene
            direction="editorial-minimal"
            variationSeed="bench-data-04"
            eyebrow="تقرير الأداء السنوي · 2026"
            indexNumber="94"
            lines={["الأرقام الحقيقية", "تثبت قيمة", "الهندسة المنضبطة"]}
            highlightPhrase="الهندسة المنضبطة"
            supportingCaption="نتائج قياس فعلي عبر مشاريع إنتاجية حقيقية على خوادم Linux CPU"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={clipWipe({ direction: "from-bottom" })}
          timing={transitionTiming(fps, tr[0].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["data-trend"].durationFrames}
        >
          <StatChartScene
            direction="editorial-minimal"
            variationSeed="bench-data-04"
            stepBadge="02"
            stepLabel="النمو"
            title="قفزة سرعة التسليم"
            variant="line"
            toValue={94.6}
            format="decimal"
            prefix="+"
            suffix="%"
            metricLabel="كفاءة الإطلاق الربعية"
            comparisonSubtitle="Q1 – Q4 · MEASURED BENCHMARK"
            highlightNote="ذروة الأداء في Q4"
            linePoints={[
              { label: "Q1", value: 28, valueLabel: "28%" },
              { label: "Q2", value: 52, valueLabel: "52%" },
              { label: "Q3", value: 76, valueLabel: "76%" },
              { label: "Q4", value: 95, valueLabel: "95%", highlight: true },
            ]}
            insight="تحسّن مستدام وموثق عبر جميع الفرق"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={panelSlide({ direction: "from-right" })}
          timing={transitionTiming(fps, tr[1].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["data-process"].durationFrames}
        >
          <ProcessTimelineScene
            direction="editorial-minimal"
            variationSeed="bench-data-04"
            stepBadge="03"
            stepLabel="الأثر"
            title="كيف تتحقق النتائج"
            steps={[
              {
                title: "تحديد المؤشرات والنطاق",
                detail: "أهداف رقمية واضحة قبل كتابة الكود",
                badge: "WEEK 1",
              },
              {
                title: "نظام مكونات موحّد",
                detail: "تقليص التكرار وتسريع المراجعة",
                badge: "WEEK 2",
              },
              {
                title: "فحص جودة تلقائي",
                detail: "تحقق مستمر للأنواع والأداء والصوت",
                badge: "CI QA",
              },
              {
                title: "إطلاق سحابي مستقر",
                detail: "مراقبة فورية واستجابة ثابتة 18ms",
                badge: "LIVE",
              },
            ]}
            footerNote="من الفكرة إلى الإنتاج في 14 يوماً"
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ProgressBar theme="light" />
      <Audio
        src={staticFile("projects/bench-data-story/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
