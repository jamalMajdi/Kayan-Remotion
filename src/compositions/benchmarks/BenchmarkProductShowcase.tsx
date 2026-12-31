import React from "react";
import { ShieldCheck, TrendingUp, Zap } from "lucide-react";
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
  scalePush,
  transitionTiming,
} from "../../components/cinema";
import {
  BrandRevealScene,
  OutroBrandScene,
  VisualShowcaseScene,
} from "../../templates";

/**
 * KAYAN v3.0 Benchmark #3 — Product Showcase (`bench-product-showcase`)
 * Direction: `premium-light` (seed: "bench-prod-03") + Dark Outro Contrast Flip
 * Formula: (82 + 106 + 86) - (9 + 9) = 256 frames (8.53s @ 30 FPS)
 */
export const BENCH_PRODUCT_FPS = 30;

export const BENCH_PRODUCT_TIMELINE = defineTimeline({
  fps: BENCH_PRODUCT_FPS,
  scenes: [
    { id: "prod-brand", durationFrames: 82, audioProfile: "music-only" },
    { id: "prod-phone", durationFrames: 106, audioProfile: "music-only" },
    { id: "prod-outro", durationFrames: 86, audioProfile: "impact-hit" },
  ],
  transitions: [
    { durationFrames: 9, name: "scalePush", sfx: "whoosh", sfxGain: 0.7 },
    { durationFrames: 9, name: "contrastFlip", sfx: "whoosh", sfxGain: 0.74 },
  ],
  sfxCues: [
    { sceneId: "prod-brand", localFrame: 6, type: "pop", gain: 0.68 },
    { sceneId: "prod-phone", localFrame: 22, type: "pop", gain: 0.65 },
    { sceneId: "prod-phone", localFrame: 42, type: "success", gain: 0.72 },
    { sceneId: "prod-outro", localFrame: 12, type: "hit", gain: 0.78 },
  ],
});

export const BENCH_PRODUCT_DURATION_FRAMES =
  BENCH_PRODUCT_TIMELINE.totalFrames; // 256

export const BenchmarkProductShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = BENCH_PRODUCT_TIMELINE.sceneById;
  const tr = BENCH_PRODUCT_TIMELINE.transitions;

  const isLightActive = frame < s["prod-outro"].startFrame + 4;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: "#FAFAF9", overflow: "hidden" }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence
          durationInFrames={s["prod-brand"].durationFrames}
        >
          <BrandRevealScene
            direction="premium-light"
            variationSeed="bench-prod-03"
            kicker="KAYAN MOBILE · EDITION 3.0"
            tagline="تجربة تطبيق صُمّمت لتدوم"
            underlinePhrase="لتدوم"
            storyLine="أداء لحظي وتصميم عربي نقي على كل شاشة"
            pillars={["سرعة 18ms", "حماية TLS 1.3", "تجربة عربية"]}
            logoSize={255}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={scalePush({ mode: "push-in" })}
          timing={transitionTiming(fps, tr[0].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["prod-phone"].durationFrames}
        >
          <VisualShowcaseScene
            direction="premium-light"
            variationSeed="bench-prod-03"
            stepBadge="02"
            stepLabel="الواجهة"
            title="لوحة تحكم العميل"
            subtext="وضوح فوري للمؤشرات والأمان من شاشة واحدة"
            deviceType="phone"
            items={[
              {
                label: "تطبيق كيان للموبايل",
                tag: "MOBILE APP",
                accent: KAYAN_COLORS.purple,
              },
            ]}
            highlights={[
              { icon: Zap, label: "استجابة", value: "18ms", tone: "brand" },
              {
                icon: ShieldCheck,
                label: "حماية",
                value: "TLS 1.3",
                tone: "success",
              },
              { icon: TrendingUp, label: "تقييم", value: "4.9", tone: "brand" },
            ]}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={contrastFlip({ fromTheme: "light", toTheme: "dark" })}
          timing={transitionTiming(fps, tr[1].durationFrames)}
        />

        <TransitionSeries.Sequence
          durationInFrames={s["prod-outro"].durationFrames}
        >
          <OutroBrandScene
            theme="dark"
            mood="cinematic-dark"
            domain={KAYAN_BRAND.domain}
            tagline="جاهز لتطوير تطبيقك؟"
            underlinePhrase="تطبيقك؟"
            subtext="تصميم وتطوير متكامل من فريق كيان"
            ctaText="احجز عرضاً تقنياً"
            handle={KAYAN_BRAND.handle}
            logoSize={300}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ProgressBar theme={isLightActive ? "light" : "dark"} />
      <Audio
        src={staticFile("projects/bench-product-showcase/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
