import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { KAYAN_BRAND, KAYAN_COLORS } from "../../brand/tokens";
import { defineTimeline } from "../../brand/timeline";
import { ProgressBar } from "../../components/ProgressBar";
import {
  contrastFlip,
  lightSweep,
  transitionTiming,
} from "../../components/cinema";
import {
  BrandRevealScene,
  KineticStatementScene,
  OutroBrandScene,
  ProcessTimelineScene,
} from "../../templates";

/**
 * KAYAN v3.0 Benchmark #5 — Cinematic Storytelling (`bench-cinematic-story`)
 * Direction: `cinematic-dark` -> `documentary` -> `premium-light` -> `documentary`
 * Formula: (78 + 76 + 86 + 75) - (9 + 9 + 9) = 288 frames (9.60s @ 30 FPS)
 */
export const BENCH_CINEMA_FPS = 30;

export const BENCH_CINEMA_TIMELINE = defineTimeline({
  fps: BENCH_CINEMA_FPS,
  scenes: [
    { id: "cin-open", durationFrames: 78, audioProfile: "music-only" },
    { id: "cin-narrative", durationFrames: 76, audioProfile: "tension-dip" },
    { id: "cin-pillars", durationFrames: 86, audioProfile: "music-only" },
    { id: "cin-outro", durationFrames: 75, audioProfile: "music-only" },
  ],
  transitions: [
    { durationFrames: 9, name: "lightSweep", sfx: "whoosh", sfxGain: 0.62 },
    { durationFrames: 9, name: "contrastFlip", sfx: "whoosh", sfxGain: 0.65 },
    { durationFrames: 9, name: "contrastFlip", sfx: "whoosh", sfxGain: 0.62 },
  ],
  sfxCues: [
    { sceneId: "cin-open", localFrame: 10, type: "riser", gain: 0.56 },
    { sceneId: "cin-pillars", localFrame: 22, type: "pop", gain: 0.58 },
    { sceneId: "cin-outro", localFrame: 14, type: "hit", gain: 0.68 },
  ],
});

export const BENCH_CINEMA_DURATION_FRAMES =
  BENCH_CINEMA_TIMELINE.totalFrames; // 288

export const BenchmarkCinematicStory: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = BENCH_CINEMA_TIMELINE.sceneById;
  const tr = BENCH_CINEMA_TIMELINE.transitions;

  const isLightActive =
    frame >= s["cin-pillars"].startFrame + 4 &&
    frame < s["cin-outro"].startFrame + 4;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence
          durationInFrames={s["cin-open"].durationFrames}
        >
          <BrandRevealScene
            direction="cinematic-dark"
            variationSeed="bench-cinema-05"
            kicker="KAYAN FILM · STORY 05"
            tagline="نصنع برمجيات تدوم لسنوات"
            underlinePhrase="تدوم لسنوات"
            storyLine="وراء كل منتج ناجح قرارات هندسية هادئة ودقيقة"
            pillars={["وضوح معماري", "أمان مستدام", "نمو بلا حدود"]}
            logoSize={255}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={lightSweep({ direction: "right-to-left" })}
          timing={transitionTiming(fps, tr[0].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["cin-narrative"].durationFrames}
        >
          <KineticStatementScene
            direction="documentary"
            variationSeed="bench-cinema-05"
            eyebrow="الفصل الأول · الفلسفة"
            indexNumber="01"
            lines={["الجودة ليست", "ميزة إضافية", "بل هي الأساس"]}
            highlightPhrase="هي الأساس"
            supportingCaption="وقفة هادئة قبل كتابة أول سطر كود تختصر شهوراً من الإصلاح"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={contrastFlip({ fromTheme: "dark", toTheme: "light" })}
          timing={transitionTiming(fps, tr[1].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["cin-pillars"].durationFrames}
        >
          <ProcessTimelineScene
            direction="premium-light"
            variationSeed="bench-cinema-05"
            stepBadge="02"
            stepLabel="الرحلة"
            title="ثلاث ركائز للاستدامة"
            steps={[
              {
                title: "تأسيس معماري صلب",
                detail: "تصميم يفصل الأعمال عن الواجهات بوضوح",
                badge: "01",
              },
              {
                title: "تجربة مستخدم محترمة",
                detail: "تباين قراءة عالٍ وسرعة استجابة فورية",
                badge: "02",
              },
              {
                title: "قابلية توسع حقيقية",
                detail: "مشروعك ينمو مع المستخدمين بلا تعثر",
                badge: "03",
              },
            ]}
            footerNote="هندسة مبنية للنمو الحقيقي"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={contrastFlip({ fromTheme: "light", toTheme: "dark" })}
          timing={transitionTiming(fps, tr[2].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["cin-outro"].durationFrames}
        >
          <OutroBrandScene
            theme="dark"
            mood="documentary"
            domain={KAYAN_BRAND.domain}
            tagline="ابنِ مشروعاً يصمد وينمو"
            underlinePhrase="يصمد وينمو"
            subtext="استوديو كيان — هندسة برمجية وإخراج سينمائي"
            ctaText="تواصل مع فريق كيان"
            handle={KAYAN_BRAND.handle}
            logoSize={295}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ProgressBar theme={isLightActive ? "light" : "dark"} />
      <Audio
        src={staticFile("projects/bench-cinematic-story/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
