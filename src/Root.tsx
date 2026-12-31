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
    </>
  );
};
