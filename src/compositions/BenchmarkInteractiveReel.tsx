import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { KAYAN_AUDIO, KAYAN_COLORS } from "../brand/tokens";
import { SceneBoxAndFan } from "../scenes/SceneBoxAndFan";
import { SceneCommentLight } from "../scenes/SceneCommentLight";
import { SceneOutroDark } from "../scenes/SceneOutroDark";

/**
 * Exact 60 FPS TransitionSeries Duration Formula (ZERO black frames at the end!):
 *   Scene 1 (200) + Scene 2 (297) + Scene 3 (145) - Trans 1 (16) - Trans 2 (14)
 *   = 642 - 30 = 612 frames (10.20s @ 60 FPS)
 */
export const BENCHMARK_FPS = 60;
export const BENCHMARK_DURATION_FRAMES = 612;

const SCENE1_FRAMES = 200;
const TRANS1_FRAMES = 16; // Dark -> Light Flip centered at frame 192 (3.20s)
const SCENE2_FRAMES = 297;
const TRANS2_FRAMES = 14; // Light -> Dark Flip centered at frame 474 (7.90s)
const SCENE3_FRAMES = 145; // Ends at global frame 612 (10.20s)

// Global frame offsets for precision audio cues
const SCENE2_GLOBAL_START = SCENE1_FRAMES - TRANS1_FRAMES; // 184
const SCENE3_GLOBAL_START = SCENE2_GLOBAL_START + SCENE2_FRAMES - TRANS2_FRAMES; // 467

/**
 * Smooth sample-accurate BGM volume curve:
 * - Full energetic presence (-16 LUFS target in master mix)
 * - Gentle micro-ducking on loud pop/hit transients so True Peak stays <= -1.0 dBTP (ZERO clipping)
 * - Smooth 0.40s (24-frame) fade-out at the end
 */
function bgmVolumeCurve(f: number): number {
  const fadeIn = interpolate(f, [0, 12], [0.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    f,
    [BENCHMARK_DURATION_FRAMES - 24, BENCHMARK_DURATION_FRAMES],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Subtle peak-protection pockets during high-energy transients
  let duck = 1.0;
  if (f >= 90 && f <= 152) {
    duck = Math.min(duck, 0.74);
  }
  if (f >= SCENE3_GLOBAL_START + 4 && f <= SCENE3_GLOBAL_START + 54) {
    duck = Math.min(duck, 0.56);
  }

  return 0.86 * fadeIn * fadeOut * duck;
}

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

      {/* ===== Frame-Exact Audio Architecture (All via staticFile) ===== */}
      <Audio src={staticFile(KAYAN_AUDIO.bgmFast)} volume={bgmVolumeCurve} />

      {/* Scene 1 SFX: Box-Select drag + snap + 3D Fanned Cards pops */}
      <Sequence from={28} durationInFrames={18}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxClick)} volume={0.44} />
      </Sequence>
      <Sequence from={62} durationInFrames={18}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxClick)} volume={0.52} />
      </Sequence>
      <Sequence from={86} durationInFrames={36}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxWhoosh)} volume={0.32} />
      </Sequence>
      <Sequence from={94} durationInFrames={28}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxPop)} volume={0.38} />
      </Sequence>
      <Sequence from={110} durationInFrames={28}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxPop)} volume={0.40} />
      </Sequence>
      <Sequence from={126} durationInFrames={28}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxPop)} volume={0.42} />
      </Sequence>

      {/* Transition 1 SFX: Dark -> Light Flip Whoosh */}
      <Sequence from={SCENE2_GLOBAL_START} durationInFrames={40}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxWhoosh)} volume={0.52} />
      </Sequence>

      {/* Scene 2 SFX: Box pop + 3 connected Arabic keystrokes + Send Click + Success + Confirm Pop */}
      <Sequence from={SCENE2_GLOBAL_START + 24} durationInFrames={26}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxPop)} volume={0.32} />
      </Sequence>
      <Sequence from={SCENE2_GLOBAL_START + 60} durationInFrames={16}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxClick)} volume={0.48} />
      </Sequence>
      <Sequence from={SCENE2_GLOBAL_START + 78} durationInFrames={16}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxClick)} volume={0.50} />
      </Sequence>
      <Sequence from={SCENE2_GLOBAL_START + 96} durationInFrames={16}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxClick)} volume={0.52} />
      </Sequence>
      <Sequence from={SCENE2_GLOBAL_START + 161} durationInFrames={16}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxClick)} volume={0.48} />
      </Sequence>
      <Sequence from={SCENE2_GLOBAL_START + 164} durationInFrames={36}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxSuccess)} volume={0.54} />
      </Sequence>
      <Sequence from={SCENE2_GLOBAL_START + 182} durationInFrames={28}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxPop)} volume={0.38} />
      </Sequence>

      {/* Transition 2 + Scene 3 SFX: Light -> Dark Flip Whoosh + Outro Impact Hit */}
      <Sequence from={SCENE3_GLOBAL_START - 2} durationInFrames={36}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxWhoosh)} volume={0.46} />
      </Sequence>
      <Sequence from={SCENE3_GLOBAL_START + 8} durationInFrames={64}>
        <Audio src={staticFile(KAYAN_AUDIO.sfxHit)} volume={0.46} />
      </Sequence>
    </AbsoluteFill>
  );
};
