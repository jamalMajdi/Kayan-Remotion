import type React from "react";
import { noise2D } from "@remotion/noise";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  type SpringConfig,
} from "remotion";
import {
  KAYAN_SPRINGS,
  MOTION_EASING,
  MOTION_INTENSITY,
  scaleFramesFrom30,
  type MotionIntensity,
  type MotionPresetName,
} from "../../brand/tokens";

export type MotionDirection = "up" | "down" | "left" | "right" | "none";
export type MotionEasingFn = (t: number) => number;

export interface MotionPresetSpec {
  name: MotionPresetName;
  /** Reference duration at 30fps (scaled automatically to active composition FPS) */
  durationAt30: number;
  /** Default exit duration at 30fps */
  exitDurationAt30: number;
  /** Default travel distance in px at balanced intensity */
  distancePx: number;
  /** Starting scale on entrance (1 = no scale shift) */
  scaleFrom: number;
  /** Ending scale on exit */
  scaleTo: number;
  /** Use physics spring instead of pure bezier curve */
  useSpring: boolean;
  /** Spring config when `useSpring` is true */
  springConfig?: Partial<SpringConfig>;
  /** Easing curve for non-spring interpolation or fallback */
  easing: MotionEasingFn;
  /** Fraction of entrance duration over which opacity fades 0 -> 1 */
  opacityRampRatio: number;
  /** Subtle post-settle deterministic noise drift amplitude in px (0 = static after settle) */
  driftPx: number;
  /** Drift frequency in Hz */
  driftHz: number;
}

const TECHNICAL_EASE: MotionEasingFn = Easing.bezier(0.2, 0.9, 0.2, 1);

/**
 * KAYAN v3.0 — 6 Purposeful Motion Languages
 * Reuses `KAYAN_SPRINGS`, `MOTION_EASING`, and FPS-agnostic `scaleFramesFrom30()`.
 */
export const MOTION_PRESETS: Record<MotionPresetName, MotionPresetSpec> = {
  cinematic: {
    name: "cinematic",
    durationAt30: 12,
    exitDurationAt30: 8,
    distancePx: 22,
    scaleFrom: 0.97,
    scaleTo: 1.015,
    useSpring: false,
    easing: MOTION_EASING.expoOut,
    opacityRampRatio: 0.65,
    driftPx: 2.2,
    driftHz: 0.22,
  },
  "kinetic-type": {
    name: "kinetic-type",
    durationAt30: 9,
    exitDurationAt30: 7,
    distancePx: 28,
    scaleFrom: 0.99,
    scaleTo: 0.99,
    useSpring: true,
    springConfig: KAYAN_SPRINGS.cinemaTight,
    easing: MOTION_EASING.expoOut,
    opacityRampRatio: 0.48,
    driftPx: 0,
    driftHz: 0,
  },
  organic: {
    name: "organic",
    durationAt30: 14,
    exitDurationAt30: 9,
    distancePx: 24,
    scaleFrom: 0.96,
    scaleTo: 0.98,
    useSpring: false,
    easing: MOTION_EASING.quintOut,
    opacityRampRatio: 0.72,
    driftPx: 4.5,
    driftHz: 0.28,
  },
  technical: {
    name: "technical",
    durationAt30: 8,
    exitDurationAt30: 6,
    distancePx: 18,
    scaleFrom: 0.985,
    scaleTo: 0.99,
    useSpring: false,
    easing: TECHNICAL_EASE,
    opacityRampRatio: 0.42,
    driftPx: 0,
    driftHz: 0,
  },
  elastic: {
    name: "elastic",
    durationAt30: 11,
    exitDurationAt30: 7,
    distancePx: 26,
    scaleFrom: 0.88,
    scaleTo: 0.94,
    useSpring: true,
    springConfig: { damping: 12, stiffness: 250, mass: 0.8 },
    easing: MOTION_EASING.expoOut,
    opacityRampRatio: 0.42,
    driftPx: 0,
    driftHz: 0,
  },
  dramatic: {
    name: "dramatic",
    durationAt30: 14,
    exitDurationAt30: 8,
    distancePx: 38,
    scaleFrom: 0.91,
    scaleTo: 1.05,
    useSpring: false,
    easing: MOTION_EASING.cinemaWhip,
    opacityRampRatio: 0.55,
    driftPx: 1.5,
    driftHz: 0.18,
  },
};

function directionVector(direction: MotionDirection): { x: number; y: number } {
  switch (direction) {
    case "up":
      return { x: 0, y: 1 }; // enters from below moving upward
    case "down":
      return { x: 0, y: -1 }; // enters from above moving downward
    case "left":
      return { x: 1, y: 0 }; // enters from right moving left (natural RTL flow)
    case "right":
      return { x: -1, y: 0 }; // enters from left moving right
    case "none":
    default:
      return { x: 0, y: 0 };
  }
}

function exitDirectionVector(direction: MotionDirection): { x: number; y: number } {
  switch (direction) {
    case "up":
      return { x: 0, y: -1 };
    case "down":
      return { x: 0, y: 1 };
    case "left":
      return { x: -1, y: 0 };
    case "right":
      return { x: 1, y: 0 };
    case "none":
    default:
      return { x: 0, y: 0 };
  }
}

function formatTransform(tx: number, ty: number, scale: number): string | undefined {
  const parts: string[] = [];
  if (Math.abs(tx) > 0.04 || Math.abs(ty) > 0.04) {
    parts.push(`translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`);
  }
  if (Math.abs(scale - 1) > 0.0004) {
    parts.push(`scale(${scale.toFixed(4)})`);
  }
  return parts.length > 0 ? parts.join(" ") : undefined;
}

export interface BeatMotionOptions {
  /** Named motion preset (default "cinematic") */
  preset?: MotionPresetName;
  /** Scene-relative start frame (default 0) */
  startFrame?: number;
  /** Additional stagger/beat delay in frames (default 0) */
  delayFrames?: number;
  /** Override duration in frames (defaults to FPS-scaled preset duration) */
  durationFrames?: number;
  /** Entrance travel direction (default "up") */
  direction?: MotionDirection;
  /** Motion intensity multiplier (default "balanced") */
  intensity?: MotionIntensity;
  /** Override travel distance in px */
  distance?: number;
  /** Override initial scale (e.g. 0.94 -> 1.0) */
  scaleFrom?: number;
  /** Optional custom easing curve (overrides spring/curve of preset) */
  easing?: MotionEasingFn;
  /** Enable gentle post-settle deterministic drift (defaults to preset's driftPx > 0) */
  enableDrift?: boolean;
  /** Deterministic seed for post-settle organic drift */
  seed?: string;
}

export interface BeatMotionResult {
  /** Progress value (0 before start -> ~1 after settle; may slightly overshoot for elastic) */
  progress: number;
  /** Clamped 0..1 visibility opacity */
  opacity: number;
  translateX: number;
  translateY: number;
  scale: number;
  /** True once frame has passed start + duration */
  isSettled: boolean;
  transform: string | undefined;
  style: React.CSSProperties;
}

/**
 * Pure deterministic beat-motion evaluator (safe to call inside `.map()` loops
 * for staggered lists without violating React hook rules).
 */
export function computeBeatMotion(
  frame: number,
  fps: number,
  options: BeatMotionOptions = {}
): BeatMotionResult {
  const presetName: MotionPresetName = options.preset ?? "cinematic";
  const spec = MOTION_PRESETS[presetName];
  const motion = MOTION_INTENSITY[options.intensity ?? "balanced"];

  const originFrame = (options.startFrame ?? 0) + (options.delayFrames ?? 0);
  const duration = Math.max(
    1,
    options.durationFrames ?? scaleFramesFrom30(spec.durationAt30, fps)
  );
  const localFrame = frame - originFrame;

  if (localFrame <= 0) {
    const dir = directionVector(options.direction ?? "up");
    const dist = (options.distance ?? spec.distancePx) * motion.travelScale;
    const rawScaleFrom = options.scaleFrom ?? spec.scaleFrom;
    const scale = 1 - (1 - rawScaleFrom) * motion.scaleDelta;
    const tx = dir.x * dist;
    const ty = dir.y * dist;
    const transform = formatTransform(tx, ty, scale);
    return {
      progress: 0,
      opacity: 0,
      translateX: tx,
      translateY: ty,
      scale,
      isSettled: false,
      transform,
      style: { opacity: 0, transform },
    };
  }

  let progress: number;
  if (options.easing) {
    progress = interpolate(localFrame, [0, duration], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: options.easing,
    });
  } else if (spec.useSpring) {
    progress = spring({
      frame: localFrame,
      fps,
      config: spec.springConfig ?? KAYAN_SPRINGS.cinemaTight,
      durationInFrames: duration,
    });
  } else {
    progress = interpolate(localFrame, [0, duration], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: spec.easing,
    });
  }

  const opacityFrames = Math.max(2, Math.round(duration * spec.opacityRampRatio));
  const opacity = interpolate(localFrame, [0, opacityFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dir = directionVector(options.direction ?? "up");
  const dist = (options.distance ?? spec.distancePx) * motion.travelScale;
  const rawScaleFrom = options.scaleFrom ?? spec.scaleFrom;
  const effectiveScaleFrom = 1 - (1 - rawScaleFrom) * motion.scaleDelta;

  let tx = dir.x * dist * (1 - progress);
  let ty = dir.y * dist * (1 - progress);
  const scale = effectiveScaleFrom + (1 - effectiveScaleFrom) * progress;

  // Optional gentle deterministic drift after entrance settles
  const useDrift = options.enableDrift ?? spec.driftPx > 0;
  if (useDrift && spec.driftPx > 0 && localFrame > 0) {
    const settleWeight = interpolate(
      localFrame,
      [duration * 0.65, duration * 1.3],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const tSec = frame / Math.max(1, fps);
    const seed = options.seed ?? `kayan-motion-${presetName}`;
    const amp = spec.driftPx * motion.travelScale * settleWeight;
    tx += noise2D(`${seed}-x`, tSec * spec.driftHz, 0.31) * amp;
    ty += noise2D(`${seed}-y`, 0.73, tSec * spec.driftHz) * amp;
  }

  const transform = formatTransform(tx, ty, scale);
  return {
    progress,
    opacity,
    translateX: tx,
    translateY: ty,
    scale,
    isSettled: localFrame >= duration,
    transform,
    style: { opacity, transform },
  };
}

/**
 * Reusable React hook driving beat-synchronized entrances using KAYAN motion presets.
 */
export function useBeatMotion(options: BeatMotionOptions = {}): BeatMotionResult {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return computeBeatMotion(frame, fps, options);
}

export interface ExitMotionOptions {
  /** Named motion preset (default "cinematic") */
  preset?: MotionPresetName;
  /** Frame when exit begins (defaults to `durationInFrames - exitDurationFrames`) */
  exitStartFrame?: number;
  /** Additional offset frames applied to `exitStartFrame` */
  delayFrames?: number;
  /** Exit duration in frames (defaults to FPS-scaled preset exit duration) */
  durationFrames?: number;
  /** Exit travel direction (default "up") */
  direction?: MotionDirection;
  /** Motion intensity multiplier */
  intensity?: MotionIntensity;
  /** Override travel distance in px */
  distance?: number;
  /** Override target scale on exit */
  scaleTo?: number;
  /** Optional custom easing curve */
  easing?: MotionEasingFn;
}

export interface ExitMotionResult {
  /** 0 before exit begins -> 1 when fully exited */
  progress: number;
  /** 1 before exit -> 0 when fully exited */
  opacity: number;
  translateX: number;
  translateY: number;
  scale: number;
  isExiting: boolean;
  transform: string | undefined;
  style: React.CSSProperties;
}

/**
 * Pure deterministic exit-motion evaluator.
 */
export function computeExitMotion(
  frame: number,
  fps: number,
  durationInFrames: number,
  options: ExitMotionOptions = {}
): ExitMotionResult {
  const presetName: MotionPresetName = options.preset ?? "cinematic";
  const spec = MOTION_PRESETS[presetName];
  const motion = MOTION_INTENSITY[options.intensity ?? "balanced"];

  const duration = Math.max(
    1,
    options.durationFrames ?? scaleFramesFrom30(spec.exitDurationAt30, fps)
  );
  const start =
    (options.exitStartFrame ?? Math.max(0, durationInFrames - duration)) +
    (options.delayFrames ?? 0);

  if (frame <= start) {
    return {
      progress: 0,
      opacity: 1,
      translateX: 0,
      translateY: 0,
      scale: 1,
      isExiting: false,
      transform: undefined,
      style: { opacity: 1 },
    };
  }

  const rawP = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: options.easing ?? MOTION_EASING.cinemaWhip,
  });

  const dir = exitDirectionVector(options.direction ?? "up");
  const dist = (options.distance ?? spec.distancePx * 0.85) * motion.travelScale;
  const targetScale = options.scaleTo ?? spec.scaleTo;
  const scale = 1 + (targetScale - 1) * motion.scaleDelta * rawP;
  const tx = dir.x * dist * rawP;
  const ty = dir.y * dist * rawP;
  const opacity = interpolate(rawP, [0.15, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const transform = formatTransform(tx, ty, scale);

  return {
    progress: rawP,
    opacity,
    translateX: tx,
    translateY: ty,
    scale,
    isExiting: true,
    transform,
    style: { opacity, transform },
  };
}

/**
 * Reusable React hook driving synchronized scene/element exits.
 */
export function useExitMotion(options: ExitMotionOptions = {}): ExitMotionResult {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return computeExitMotion(frame, fps, durationInFrames, options);
}

export interface MotionContinuityOptions {
  /** Directional momentum inherited from the previous scene's transition */
  incomingDirection?: MotionDirection;
  /** Directional momentum seeded into the upcoming scene's transition */
  outgoingDirection?: MotionDirection;
  /** Frames over which incoming momentum decelerates to rest (default FPS-scaled 9f) */
  carryInFrames?: number;
  /** Frames before scene end where outgoing momentum begins (default FPS-scaled 6f) */
  carryOutFrames?: number;
  /** Pixel amplitude of carry-over travel (default 26px — subtle, zero abrupt jump) */
  carryDistancePx?: number;
  /** Subtle scale settle delta (default 0.025) */
  carryScaleDelta?: number;
  /** Motion preset controlling curve feel */
  preset?: MotionPresetName;
  /** Motion intensity multiplier */
  intensity?: MotionIntensity;
}

export interface MotionContinuityResult {
  phase: "enter" | "hold" | "exit";
  enterProgress: number;
  exitProgress: number;
  translateX: number;
  translateY: number;
  scale: number;
  opacity: number;
  transform: string | undefined;
  style: React.CSSProperties;
}

/**
 * KAYAN v3.0 — Motion Continuity Hook
 * Preserves directional momentum across consecutive scenes so transitions feel
 * physically connected rather than cutting between unrelated static cards.
 */
export function useMotionContinuity(
  options: MotionContinuityOptions = {}
): MotionContinuityResult {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const presetSpec = MOTION_PRESETS[options.preset ?? "cinematic"];
  const motion = MOTION_INTENSITY[options.intensity ?? "balanced"];
  const inDir = options.incomingDirection ?? "none";
  const outDir = options.outgoingDirection ?? "none";

  const carryIn = Math.max(
    1,
    options.carryInFrames ?? scaleFramesFrom30(9, fps)
  );
  const carryOut = Math.max(
    1,
    options.carryOutFrames ?? scaleFramesFrom30(6, fps)
  );
  const dist = (options.carryDistancePx ?? 26) * motion.travelScale;
  const scaleDelta = (options.carryScaleDelta ?? 0.025) * motion.scaleDelta;

  const enterProgress =
    inDir === "none"
      ? 1
      : interpolate(frame, [0, carryIn], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: presetSpec.easing,
        });

  const outStart = Math.max(carryIn, durationInFrames - carryOut);
  const exitProgress =
    outDir === "none" || frame <= outStart
      ? 0
      : interpolate(frame, [outStart, durationInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: MOTION_EASING.cubicInOut,
        });

  const inVec = directionVector(inDir);
  const outVec = exitDirectionVector(outDir);

  const tx =
    inVec.x * dist * (1 - enterProgress) + outVec.x * dist * 0.65 * exitProgress;
  const ty =
    inVec.y * dist * (1 - enterProgress) + outVec.y * dist * 0.65 * exitProgress;
  const scale =
    1 - scaleDelta * (1 - enterProgress) + scaleDelta * 0.6 * exitProgress;

  const phase: "enter" | "hold" | "exit" =
    enterProgress < 0.999 ? "enter" : exitProgress > 0.001 ? "exit" : "hold";

  const transform = formatTransform(tx, ty, scale);
  return {
    phase,
    enterProgress,
    exitProgress,
    translateX: tx,
    translateY: ty,
    scale,
    opacity: 1,
    transform,
    style: { transform },
  };
}
