import React from "react";
import { Composition } from "remotion";
import { KAYAN_CANVAS } from "./brand/tokens";
import {
  AI_VS_ENG_DURATION_FRAMES,
  AI_VS_ENG_FPS,
  AiVsEngineeringReel,
} from "./compositions/AiVsEngineeringReel";
import {
  BENCHMARK_DURATION_FRAMES,
  BENCHMARK_FPS,
  BenchmarkInteractiveReel,
} from "./compositions/BenchmarkInteractiveReel";
import {
  SMOKE_DURATION_FRAMES,
  SMOKE_FPS,
  StudioTemplatesSmoke,
} from "./compositions/StudioTemplatesSmoke";
import {
  BENCH_TECH_AD_DURATION_FRAMES,
  BENCH_TECH_AD_FPS,
  BenchmarkTechAd,
} from "./compositions/benchmarks/BenchmarkTechAd";
import {
  BENCH_EDU_DURATION_FRAMES,
  BENCH_EDU_FPS,
  BenchmarkEduExplainer,
} from "./compositions/benchmarks/BenchmarkEduExplainer";
import {
  BENCH_PRODUCT_DURATION_FRAMES,
  BENCH_PRODUCT_FPS,
  BenchmarkProductShowcase,
} from "./compositions/benchmarks/BenchmarkProductShowcase";
import {
  BENCH_DATA_DURATION_FRAMES,
  BENCH_DATA_FPS,
  BenchmarkDataStory,
} from "./compositions/benchmarks/BenchmarkDataStory";
import {
  BENCH_CINEMA_DURATION_FRAMES,
  BENCH_CINEMA_FPS,
  BenchmarkCinematicStory,
} from "./compositions/benchmarks/BenchmarkCinematicStory";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AiVsEngineeringReel"
        component={AiVsEngineeringReel}
        durationInFrames={AI_VS_ENG_DURATION_FRAMES}
        fps={AI_VS_ENG_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
      <Composition
        id="BenchmarkInteractiveReel"
        component={BenchmarkInteractiveReel}
        durationInFrames={BENCHMARK_DURATION_FRAMES}
        fps={BENCHMARK_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
      <Composition
        id="StudioTemplatesSmoke"
        component={StudioTemplatesSmoke}
        durationInFrames={SMOKE_DURATION_FRAMES}
        fps={SMOKE_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
        defaultProps={{ showSafeZones: false }}
      />

      {/* KAYAN v3.0 Creative Benchmarks (5 Distinct Creative Directions) */}
      <Composition
        id="BenchmarkTechAd"
        component={BenchmarkTechAd}
        durationInFrames={BENCH_TECH_AD_DURATION_FRAMES}
        fps={BENCH_TECH_AD_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
      <Composition
        id="BenchmarkEduExplainer"
        component={BenchmarkEduExplainer}
        durationInFrames={BENCH_EDU_DURATION_FRAMES}
        fps={BENCH_EDU_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
      <Composition
        id="BenchmarkProductShowcase"
        component={BenchmarkProductShowcase}
        durationInFrames={BENCH_PRODUCT_DURATION_FRAMES}
        fps={BENCH_PRODUCT_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
      <Composition
        id="BenchmarkDataStory"
        component={BenchmarkDataStory}
        durationInFrames={BENCH_DATA_DURATION_FRAMES}
        fps={BENCH_DATA_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
      <Composition
        id="BenchmarkCinematicStory"
        component={BenchmarkCinematicStory}
        durationInFrames={BENCH_CINEMA_DURATION_FRAMES}
        fps={BENCH_CINEMA_FPS}
        width={KAYAN_CANVAS.width}
        height={KAYAN_CANVAS.height}
      />
    </>
  );
};
