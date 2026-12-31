import React from "react";
import { Cpu, Database, ShieldCheck, Zap } from "lucide-react";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { KAYAN_COLORS, KAYAN_FONTS } from "../../brand/tokens";
import { alignCaptionsFromWords, defineTimeline } from "../../brand/timeline";
import { ProgressBar } from "../../components/ProgressBar";
import { WordByWordCaption } from "../../components/WordByWordCaption";
import {
  AnimatedIcon,
  clipWipe,
  scalePush,
  transitionTiming,
} from "../../components/cinema";
import {
  ArchitectureFlowScene,
  CodeLiveScene,
  HookKineticScene,
} from "../../templates";

/**
 * KAYAN v3.0 Benchmark #2 — Educational Explainer (`bench-edu-explainer`)
 * Direction: `futuristic-tech` (seed: "bench-edu-02")
 * Formula: (86 + 106 + 96) - (8 + 8) = 272 frames (9.07s @ 30 FPS)
 */
export const BENCH_EDU_FPS = 30;

export const BENCH_EDU_TIMELINE = defineTimeline({
  fps: BENCH_EDU_FPS,
  scenes: [
    { id: "edu-hook", durationFrames: 86, audioProfile: "music-only" },
    { id: "edu-arch", durationFrames: 106, audioProfile: "tension-dip" },
    { id: "edu-code", durationFrames: 96, audioProfile: "music-only" },
  ],
  transitions: [
    { durationFrames: 8, name: "clipWipe", sfx: "whoosh", sfxGain: 0.65 },
    { durationFrames: 8, name: "scalePush", sfx: "whoosh", sfxGain: 0.68 },
  ],
  sfxCues: [
    { sceneId: "edu-hook", localFrame: 6, type: "pop", gain: 0.65 },
    { sceneId: "edu-arch", localFrame: 16, type: "click", gain: 0.6 },
    { sceneId: "edu-arch", localFrame: 42, type: "click", gain: 0.62 },
    { sceneId: "edu-code", localFrame: 22, type: "click", gain: 0.58 },
    { sceneId: "edu-code", localFrame: 60, type: "success", gain: 0.78 },
  ],
});

export const BENCH_EDU_DURATION_FRAMES = BENCH_EDU_TIMELINE.totalFrames; // 272

const TOP_CLEARANCE = 240;

// Demonstrates P5 Whisper-style word alignment -> 3-5 word zero-overlap capsules
const EDU_CAPTIONS = alignCaptionsFromWords(
  [
    { word: "كيف", start: 0.15, end: 0.45 },
    { word: "يحافظ", start: 0.46, end: 0.85 },
    { word: "النظام", start: 0.86, end: 1.3 },
    { word: "على", start: 1.31, end: 1.6 },
    { word: "استجابة", start: 1.61, end: 2.15 },
    { word: "18ms؟", start: 2.16, end: 2.65 },
    { word: "الطلب", start: 2.9, end: 3.35 },
    { word: "يعبر", start: 3.36, end: 3.78 },
    { word: "بوابة", start: 3.79, end: 4.25 },
    { word: "الحافة", start: 4.26, end: 4.78 },
    { word: "ثم", start: 4.82, end: 5.1 },
    { word: "يتوزع", start: 5.11, end: 5.55 },
    { word: "بذكاء", start: 5.56, end: 6.02 },
    { word: "عبر", start: 6.03, end: 6.28 },
    { word: "التخزين.", start: 6.29, end: 6.72 },
    { word: "كود", start: 6.95, end: 7.3 },
    { word: "TypeScript", start: 7.31, end: 7.82 },
    { word: "موثق", start: 7.83, end: 8.28 },
    { word: "وقابل", start: 8.29, end: 8.65 },
    { word: "للتوسع.", start: 8.66, end: 9.0 },
  ],
  {
    minWords: 3,
    maxWords: 5,
    highlightKeywords: ["18ms", "الحافة", "TypeScript", "للتوسع"],
  }
);

export const BenchmarkEduExplainer: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = BENCH_EDU_TIMELINE.sceneById;
  const tr = BENCH_EDU_TIMELINE.transitions;

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={s["edu-hook"].durationFrames}>
          <HookKineticScene
            theme="dark"
            mood="futuristic-tech"
            stepBadge="01"
            stepLabel="المفهوم"
            badgeText="EDGE ARCHITECTURE · 101"
            icon={Cpu}
            iconTone="brand"
            headline={"كيف يعمل النظام\nبزمن استجابة 18ms"}
            underlinePhrase="18ms"
            accentWord="توجيه ذكي"
            topClearancePx={TOP_CLEARANCE}
            surfaceContent={
              <div className="flex items-center justify-around gap-3">
                <div className="flex items-center gap-2.5">
                  <AnimatedIcon
                    icon={ShieldCheck}
                    tone="success"
                    size={22}
                    capsule
                    startFrame={10}
                    pulse={false}
                  />
                  <span
                    style={{
                      fontFamily: KAYAN_FONTS.display,
                      fontSize: 25,
                      fontWeight: 800,
                    }}
                  >
                    حماية فورية
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <AnimatedIcon
                    icon={Zap}
                    tone="brand"
                    size={22}
                    capsule
                    startFrame={14}
                    pulse={false}
                  />
                  <span
                    style={{
                      fontFamily: KAYAN_FONTS.display,
                      fontSize: 25,
                      fontWeight: 800,
                    }}
                  >
                    تخزين مؤقت
                  </span>
                </div>
              </div>
            }
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={clipWipe({ direction: "from-right" })}
          timing={transitionTiming(fps, tr[0].durationFrames)}
        />

        <TransitionSeries.Sequence durationInFrames={s["edu-arch"].durationFrames}>
          <ArchitectureFlowScene
            direction="futuristic-tech"
            variationSeed="bench-edu-02"
            stepBadge="02"
            stepLabel="المعمارية"
            title="مسار الطلب السحابي"
            showDataFlow
            topClearancePx={TOP_CLEARANCE}
            nodes={[
              {
                title: "بوابة الحافة والتوثيق",
                subtitle: "تحقق فوري وتوجيه ذكي لأقرب عقدة",
                tag: "GATEWAY",
                layer: "EDGE",
                latency: "4ms",
                status: "healthy",
                accent: KAYAN_COLORS.info,
                icon: ShieldCheck,
                tone: "brand",
              },
              {
                title: "محرك الخدمات الأساسية",
                subtitle: "معالجة متوازية مع ذاكرة Cache",
                tag: "CORE API",
                layer: "CORE",
                latency: "10ms",
                status: "active",
                accent: KAYAN_COLORS.purple,
                icon: Cpu,
                tone: "brand",
              },
              {
                title: "طبقة البيانات الموزعة",
                subtitle: "قراءة فورية ونسخ احتياطي تلقائي",
                tag: "STORAGE",
                layer: "DATA",
                latency: "4ms",
                status: "healthy",
                accent: KAYAN_COLORS.success,
                icon: Database,
                tone: "success",
              },
            ]}
            statusLabel="EDGE TELEMETRY · 18ms END-TO-END"
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={scalePush({ mode: "push-in" })}
          timing={transitionTiming(fps, tr[1].durationFrames)}
        />

        <TransitionSeries.Sequence durationInFrames={s["edu-code"].durationFrames}>
          <CodeLiveScene
            theme="dark"
            mood="futuristic-tech"
            stepBadge="03"
            stepLabel="التطبيق"
            title="كود نظيف بنتائج موثقة"
            filename="edge-router.ts"
            lang="TypeScript"
            lines={[
              "// KAYAN Edge Cache Router",
              "export async function handleReq(id: string) {",
              "  const hit = await edgeCache.get(id);",
              "  if (hit) return { status: 200, ms: 4, hit };",
              "  return corePool.resolveAndCache(id);",
              "}",
            ]}
            command="$ npm run test:edge-latency"
            outputBadge="18ms PASS"
            outputText="P95: 18ms · 0 Errors · 99.98% Uptime"
            status="success"
            topClearancePx={TOP_CLEARANCE}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ProgressBar theme="dark" />
      <WordByWordCaption
        captions={EDU_CAPTIONS}
        position="top"
        theme="dark"
      />
      <Audio
        src={staticFile("projects/bench-edu-explainer/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
