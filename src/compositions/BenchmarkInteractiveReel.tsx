import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { defineTimeline } from "../brand/timeline";
import { KAYAN_COLORS } from "../brand/tokens";
import { SceneBoxAndFan } from "../scenes/SceneBoxAndFan";
import { SceneCommentLight } from "../scenes/SceneCommentLight";
import { SceneOutroDark } from "../scenes/SceneOutroDark";

/**
 * KAYAN Cinema v3.0 — BenchmarkInteractiveReel (`benchmark-interactive`)
 * Single-Source-of-Truth 60 FPS Timeline via `defineTimeline()`:
 *   Scene 1 (200) + Scene 2 (297) + Scene 3 (145) - Trans 1 (16) - Trans 2 (14)
 *   = 642 - 30 = 612 frames (10.20s @ 60 FPS, ZERO black frames!)
 * Audio unified into `scripts/build-audio.mjs` (`public/projects/benchmark-interactive/master_mix.wav`)
 * guaranteeing <= -1.0 dBTP broadcast limiting with zero clipping.
 */
export const BENCHMARK_FPS = 60;

export const BENCHMARK_TIMELINE = defineTimeline({
  fps: BENCHMARK_FPS,
  scenes: [
    { id: "box-and-fan", durationFrames: 200, audioProfile: "music-only" },
    { id: "comment-light", durationFrames: 297, audioProfile: "music-only" },
    { id: "outro-dark", durationFrames: 145, audioProfile: "impact-hit" },
  ],
  transitions: [16, 14],
});

export const BENCHMARK_DURATION_FRAMES = BENCHMARK_TIMELINE.totalFrames; // 612

const SCENE1_FRAMES = BENCHMARK_TIMELINE.sceneById["box-and-fan"].durationFrames; // 200
const TRANS1_FRAMES = BENCHMARK_TIMELINE.transitions[0].durationFrames; // 16
const SCENE2_FRAMES = BENCHMARK_TIMELINE.sceneById["comment-light"].durationFrames; // 297
const TRANS2_FRAMES = BENCHMARK_TIMELINE.transitions[1].durationFrames; // 14
const SCENE3_FRAMES = BENCHMARK_TIMELINE.sceneById["outro-dark"].durationFrames; // 145
const SCENE3_GLOBAL_START = BENCHMARK_TIMELINE.sceneById["outro-dark"].startFrame; // 467

export const BenchmarkInteractiveReel: React.FC = () => {
  const frame = useCurrentFrame();
  const progressPct = (frame / (BENCHMARK_DURATION_FRAMES - 1)) * 100;
  const isLightActive =
    frame >= SCENE1_FRAMES - Math.floor(TRANS1_FRAMES / 2) &&
    frame < SCENE3_GLOBAL_START + Math.floor(TRANS2_FRAMES / 2);

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      {/* Visual Timeline: Zero-Gap TransitionSeries */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE1_FRAMES}>
          <SceneBoxAndFan />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANS1_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE2_FRAMES}>
          <SceneCommentLight />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: TRANS2_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE3_FRAMES}>
          <SceneOutroDark />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Top Adaptive Progress Hairline */}
      <div
        dir="ltr"
        className="pointer-events-none absolute inset-x-0 top-0 z-50"
        style={{
          height: isLightActive ? 5 : 4,
          backgroundColor: isLightActive
            ? "rgba(15, 23, 42, 0.16)"
            : "rgba(255, 255, 255, 0.12)",
        }}
      >
        <div
          style={{
            width: `${progressPct.toFixed(2)}%`,
            height: "100%",
            background: isLightActive
              ? `linear-gradient(90deg, ${KAYAN_COLORS.lightInk} 0%, ${KAYAN_COLORS.purple} 52%, ${KAYAN_COLORS.orange} 100%)`
              : `linear-gradient(90deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
            boxShadow: "0 0 12px rgba(108, 58, 237, 0.65)",
          }}
        />
      </div>

      {/* Unified Pre-Mastered Broadcast Audio Track (<= -1.0 dBTP, ZERO clipping) */}
      <Audio
        src={staticFile("projects/benchmark-interactive/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
