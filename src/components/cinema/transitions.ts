import React from "react";
import {
  linearTiming,
  type TransitionPresentation,
  type TransitionPresentationComponentProps,
  type TransitionTiming,
} from "@remotion/transitions";
import { AbsoluteFill, interpolate } from "remotion";
import {
  KAYAN_COLORS,
  KINETIC_PACING,
  MOTION_EASING,
  MOTION_INTENSITY,
  scaleFramesFrom30,
  type CinemaTheme,
  type CreativeDirectionName,
  type MotionIntensity,
  type TransitionName,
  type VisualMood,
} from "../../brand/tokens";
import type { MotionDirection } from "./motion";
import {
  SmartWhipTransition,
  smartWhip,
  smartWhipTiming,
  type SmartWhipDirection,
  type SmartWhipMode,
  type SmartWhipProps,
  type SmartWhipTransitionProps,
} from "./SmartWhipTransition";

export {
  SmartWhipTransition,
  smartWhip,
  smartWhipTiming,
  type SmartWhipDirection,
  type SmartWhipMode,
  type SmartWhipProps,
  type SmartWhipTransitionProps,
};

/* ============================================================================
 * Shared Timing Helper
 * ========================================================================== */

/**
 * Returns FPS-scaled `TransitionTiming` calibrated to KAYAN kinetic pacing.
 * Default is 7 frames @ 30fps; editorial bridges (`contrastFlip`, `lightSweep`)
 * may pass up to 10 frames @ 30fps while staying crisp and zero-black-frame.
 */
export function transitionTiming(
  fps: number,
  framesAt30: number = KINETIC_PACING.transition.defaultFramesAt30
): TransitionTiming {
  const clamped = Math.max(5, Math.min(12, framesAt30));
  return linearTiming({
    durationInFrames: scaleFramesFrom30(clamped, fps),
  });
}

/* ============================================================================
 * 1. contrastFlip() — Luminance/Exposure Bridge for Dark <-> Light Flips
 * ========================================================================== */

export interface ContrastFlipProps extends Record<string, unknown> {
  /** Outgoing scene theme (default "dark") */
  fromTheme?: CinemaTheme;
  /** Incoming scene theme (default "light") */
  toTheme?: CinemaTheme;
  /** Subtle hairline accent tint during the exposure bridge */
  accentHex?: string;
  /** Peak opacity of the luminance exposure veil at p=0.5 (default 0.48) */
  flashOpacity?: number;
  /** Subtle camera scale shift across the flip (default 0.025) */
  scaleShift?: number;
}

const ContrastFlipComponent: React.FC<
  TransitionPresentationComponentProps<ContrastFlipProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const isEntering = presentationDirection === "entering";
  const p = Math.max(0, Math.min(1, presentationProgress));
  const eased = MOTION_EASING.cubicInOut(p);

  const toTheme = passedProps.toTheme ?? "light";
  const accentHex = passedProps.accentHex ?? KAYAN_COLORS.purpleHi;
  const flashOpacity = passedProps.flashOpacity ?? 0.48;
  const scaleShift = passedProps.scaleShift ?? 0.025;

  // Bell curve peaks cleanly at p=0.5, strictly 0 at edges -> zero black dip & zero lingering tint
  const veilEnvelope = p > 0.01 && p < 0.99 ? Math.sin(Math.PI * p) : 0;
  const veilColor = toTheme === "light" ? "#FAFAF9" : "#0B0E18";

  const scale = isEntering
    ? interpolate(eased, [0, 1], [1 - scaleShift, 1])
    : interpolate(eased, [0, 1], [1, 1 + scaleShift]);

  // Overlapping crossfade guarantees solid visual continuity with zero black frame
  const opacity = isEntering
    ? interpolate(p, [0.22, 0.72], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(p, [0.42, 0.85], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  return React.createElement(
    AbsoluteFill,
    { style: { overflow: "hidden" } },
    React.createElement(
      AbsoluteFill,
      {
        style: {
          opacity,
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 50%",
        },
      },
      children
    ),
    isEntering && veilEnvelope > 0.01
      ? React.createElement("div", {
          "aria-hidden": "true",
          style: {
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            opacity: Number((veilEnvelope * flashOpacity).toFixed(3)),
            background: `radial-gradient(ellipse 90% 70% at 50% 50%, ${veilColor} 0%, ${veilColor} 68%, ${accentHex}33 100%)`,
          },
        })
      : null
  );
};

export function contrastFlip(
  props?: ContrastFlipProps
): TransitionPresentation<ContrastFlipProps> {
  return {
    component: ContrastFlipComponent,
    props: props ?? {},
  };
}

/* ============================================================================
 * 2. clipWipe() — Sharp Geometric CSS clip-path Editorial Reveal (Zero Blur)
 * ========================================================================== */

export type ClipWipeDirection =
  | "from-right"
  | "from-left"
  | "from-top"
  | "from-bottom"
  | "diagonal"
  | "inset";

export interface ClipWipeProps extends Record<string, unknown> {
  direction?: ClipWipeDirection;
  /** Optional 3px hairline accent edge tracking the wipe frontier */
  edgeAccentHex?: string;
  /** Subtle 3% counter-drift for editorial depth (default true) */
  subtleParallax?: boolean;
}

const ClipWipeComponent: React.FC<
  TransitionPresentationComponentProps<ClipWipeProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const isEntering = presentationDirection === "entering";
  const p = Math.max(0, Math.min(1, presentationProgress));
  const eased = MOTION_EASING.cubicInOut(p);

  const direction = passedProps.direction ?? "from-right";
  const edgeAccentHex = passedProps.edgeAccentHex ?? KAYAN_COLORS.purpleHi;
  const subtleParallax = passedProps.subtleParallax ?? true;

  if (!isEntering) {
    // Outgoing scene stays fully opaque underneath so zero black gaps can ever appear
    let exitTransform: string | undefined;
    if (subtleParallax) {
      const drift = eased * 3.2;
      if (direction === "from-right") exitTransform = `translate3d(-${drift.toFixed(2)}%, 0, 0)`;
      else if (direction === "from-left") exitTransform = `translate3d(${drift.toFixed(2)}%, 0, 0)`;
      else if (direction === "from-top") exitTransform = `translate3d(0, ${drift.toFixed(2)}%, 0)`;
      else if (direction === "from-bottom") exitTransform = `translate3d(0, -${drift.toFixed(2)}%, 0)`;
      else exitTransform = `scale(${(1 - eased * 0.025).toFixed(4)})`;
    }
    return React.createElement(
      AbsoluteFill,
      { style: { overflow: "hidden", transform: exitTransform } },
      children
    );
  }

  const pct = (1 - eased) * 100;
  let clipPath: string;
  let edgeStyle: React.CSSProperties | null = null;
  const showEdge = p > 0.02 && p < 0.96;

  switch (direction) {
    case "from-left":
      clipPath = `inset(0% ${pct.toFixed(2)}% 0% 0%)`;
      if (showEdge) {
        edgeStyle = {
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${(eased * 100).toFixed(2)}%`,
          width: 3,
          background: edgeAccentHex,
        };
      }
      break;
    case "from-top":
      clipPath = `inset(0% 0% ${pct.toFixed(2)}% 0%)`;
      if (showEdge) {
        edgeStyle = {
          position: "absolute",
          left: 0,
          right: 0,
          top: `${(eased * 100).toFixed(2)}%`,
          height: 3,
          background: edgeAccentHex,
        };
      }
      break;
    case "from-bottom":
      clipPath = `inset(${pct.toFixed(2)}% 0% 0% 0%)`;
      if (showEdge) {
        edgeStyle = {
          position: "absolute",
          left: 0,
          right: 0,
          top: `${pct.toFixed(2)}%`,
          height: 3,
          background: edgeAccentHex,
        };
      }
      break;
    case "diagonal": {
      // Sweeps cleanly from top-right to bottom-left across full 100%x100%
      const lead = eased * 200;
      const xTop = Math.max(0, 100 - lead);
      const xBot = Math.max(0, 160 - lead * 1.3);
      clipPath = `polygon(${xTop.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${xBot.toFixed(2)}% 100%)`;
      break;
    }
    case "inset": {
      const margin = (1 - eased) * 50;
      const radius = Math.round((1 - eased) * 48);
      clipPath = `inset(${margin.toFixed(2)}% ${margin.toFixed(2)}% ${margin.toFixed(2)}% ${margin.toFixed(2)}% round ${radius}px)`;
      break;
    }
    case "from-right":
    default:
      clipPath = `inset(0% 0% 0% ${pct.toFixed(2)}%)`;
      if (showEdge) {
        edgeStyle = {
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${pct.toFixed(2)}%`,
          width: 3,
          background: edgeAccentHex,
        };
      }
      break;
  }

  let enterTransform: string | undefined;
  if (subtleParallax && direction !== "inset" && direction !== "diagonal") {
    const enterDrift = (1 - eased) * 3.0;
    if (direction === "from-right") enterTransform = `translate3d(${enterDrift.toFixed(2)}%, 0, 0)`;
    else if (direction === "from-left") enterTransform = `translate3d(-${enterDrift.toFixed(2)}%, 0, 0)`;
    else if (direction === "from-top") enterTransform = `translate3d(0, -${enterDrift.toFixed(2)}%, 0)`;
    else if (direction === "from-bottom") enterTransform = `translate3d(0, ${enterDrift.toFixed(2)}%, 0)`;
  }

  return React.createElement(
    AbsoluteFill,
    { style: { overflow: "hidden" } },
    React.createElement(
      AbsoluteFill,
      {
        style: {
          clipPath,
          transform: enterTransform,
        },
      },
      children
    ),
    edgeStyle
      ? React.createElement("div", {
          "aria-hidden": "true",
          style: {
            pointerEvents: "none",
            opacity: Math.sin(Math.PI * p),
            ...edgeStyle,
          },
        })
      : null
  );
};

export function clipWipe(
  props?: ClipWipeProps
): TransitionPresentation<ClipWipeProps> {
  return {
    component: ClipWipeComponent,
    props: props ?? {},
  };
}

/* ============================================================================
 * 3. scalePush() — Depth Camera Zoom/Push Handoff (Zero Blur)
 * ========================================================================== */

export interface ScalePushProps extends Record<string, unknown> {
  /** "push-in" drills deeper into UI/code; "pull-out" zooms back out to macro context */
  mode?: "push-in" | "pull-out";
  /** Zoom strength multiplier (default 1.0) */
  strength?: number;
  /** Motion intensity preset */
  intensity?: MotionIntensity;
}

const ScalePushComponent: React.FC<
  TransitionPresentationComponentProps<ScalePushProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const isEntering = presentationDirection === "entering";
  const p = Math.max(0, Math.min(1, presentationProgress));
  const eased = MOTION_EASING.cinemaWhip(p);

  const mode = passedProps.mode ?? "push-in";
  const strength = passedProps.strength ?? 1.0;
  const motion = MOTION_INTENSITY[passedProps.intensity ?? "balanced"];
  const delta = 0.14 * strength * motion.scaleDelta;

  let scale: number;
  let opacity: number;

  if (mode === "pull-out") {
    if (isEntering) {
      scale = interpolate(eased, [0, 1], [1 + delta, 1]);
      opacity = interpolate(p, [0.1, 0.7], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else {
      scale = interpolate(eased, [0, 1], [1, 1 - delta * 0.85]);
      opacity = interpolate(p, [0.35, 0.95], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  } else {
    if (isEntering) {
      scale = interpolate(eased, [0, 1], [1 - delta * 0.85, 1]);
      opacity = interpolate(p, [0.1, 0.7], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else {
      scale = interpolate(eased, [0, 1], [1, 1 + delta]);
      opacity = interpolate(p, [0.35, 0.95], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  return React.createElement(
    AbsoluteFill,
    {
      style: {
        overflow: "hidden",
        opacity,
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: "50% 50%",
      },
    },
    children
  );
};

export function scalePush(
  props?: ScalePushProps
): TransitionPresentation<ScalePushProps> {
  return {
    component: ScalePushComponent,
    props: props ?? {},
  };
}

/* ============================================================================
 * 4. lightSweep() — Directional Light-Bar Sweep (Zero CSS Blur)
 * ========================================================================== */

export interface LightSweepProps extends Record<string, unknown> {
  direction?: "right-to-left" | "left-to-right" | "top-to-bottom";
  /** Primary light beam color (default KAYAN purpleHi) */
  beamColor?: string;
  /** Secondary light beam edge color (default KAYAN orangeHi) */
  secondaryColor?: string;
  /** Width of soft gradient light bar in % of canvas (default 26) */
  beamWidthPct?: number;
}

const LightSweepComponent: React.FC<
  TransitionPresentationComponentProps<LightSweepProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const isEntering = presentationDirection === "entering";
  const p = Math.max(0, Math.min(1, presentationProgress));
  const eased = MOTION_EASING.cubicInOut(p);

  const direction = passedProps.direction ?? "right-to-left";
  const beamColor = passedProps.beamColor ?? KAYAN_COLORS.purpleHi;
  const secondaryColor = passedProps.secondaryColor ?? KAYAN_COLORS.orangeHi;
  const beamWidthPct = passedProps.beamWidthPct ?? 26;

  if (!isEntering) {
    // Outgoing scene stays solid beneath the sweeping beam (zero black frames)
    return React.createElement(
      AbsoluteFill,
      {
        style: {
          overflow: "hidden",
          transform: `scale(${(1 + eased * 0.015).toFixed(4)})`,
        },
      },
      children
    );
  }

  // Sweep position travels cleanly from -beamWidth/2 to 100+beamWidth/2
  const centerPct = eased * 100;
  const beamAlpha = p > 0.01 && p < 0.99 ? Math.sin(Math.PI * p) : 0;

  let clipPath: string;
  let beamStyle: React.CSSProperties;

  if (direction === "left-to-right") {
    clipPath = `inset(0% ${(100 - centerPct).toFixed(2)}% 0% 0%)`;
    beamStyle = {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: `${(centerPct - beamWidthPct * 0.5).toFixed(2)}%`,
      width: `${beamWidthPct}%`,
      background: `linear-gradient(90deg, transparent 0%, ${beamColor}44 26%, rgba(255,255,255,0.72) 50%, ${secondaryColor}44 74%, transparent 100%)`,
    };
  } else if (direction === "top-to-bottom") {
    clipPath = `inset(0% 0% ${(100 - centerPct).toFixed(2)}% 0%)`;
    beamStyle = {
      position: "absolute",
      left: 0,
      right: 0,
      top: `${(centerPct - beamWidthPct * 0.5).toFixed(2)}%`,
      height: `${beamWidthPct}%`,
      background: `linear-gradient(180deg, transparent 0%, ${beamColor}44 26%, rgba(255,255,255,0.72) 50%, ${secondaryColor}44 74%, transparent 100%)`,
    };
  } else {
    // right-to-left (natural Arabic RTL reading momentum)
    const leadX = 100 - centerPct;
    clipPath = `inset(0% 0% 0% ${leadX.toFixed(2)}%)`;
    beamStyle = {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: `${(leadX - beamWidthPct * 0.5).toFixed(2)}%`,
      width: `${beamWidthPct}%`,
      background: `linear-gradient(90deg, transparent 0%, ${secondaryColor}44 26%, rgba(255,255,255,0.72) 50%, ${beamColor}44 74%, transparent 100%)`,
    };
  }

  return React.createElement(
    AbsoluteFill,
    { style: { overflow: "hidden" } },
    React.createElement(
      AbsoluteFill,
      { style: { clipPath } },
      children
    ),
    beamAlpha > 0.01
      ? React.createElement("div", {
          "aria-hidden": "true",
          style: {
            pointerEvents: "none",
            opacity: Number((beamAlpha * 0.92).toFixed(3)),
            ...beamStyle,
          },
        })
      : null
  );
};

export function lightSweep(
  props?: LightSweepProps
): TransitionPresentation<LightSweepProps> {
  return {
    component: LightSweepComponent,
    props: props ?? {},
  };
}

/* ============================================================================
 * 5. panelSlide() — Coordinated Editorial Panel Slide with Parallax Depth
 * ========================================================================== */

export interface PanelSlideProps extends Record<string, unknown> {
  direction?: "from-right" | "from-left" | "from-top" | "from-bottom";
  /** Crisp leading edge hairline separating the two panels */
  dividerColor?: string;
  /** Subtle depth darkening on outgoing panel (0..0.4, default 0.18) */
  depthDim?: number;
  /** Outgoing panel trail ratio relative to entering panel (default 0.35) */
  parallaxRatio?: number;
}

const PanelSlideComponent: React.FC<
  TransitionPresentationComponentProps<PanelSlideProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const isEntering = presentationDirection === "entering";
  const p = Math.max(0, Math.min(1, presentationProgress));
  const eased = MOTION_EASING.cubicInOut(p);

  const direction = passedProps.direction ?? "from-right";
  const dividerColor = passedProps.dividerColor ?? "rgba(157, 107, 255, 0.55)";
  const depthDim = passedProps.depthDim ?? 0.18;
  const parallaxRatio = passedProps.parallaxRatio ?? 0.35;

  const isHorizontal = direction === "from-right" || direction === "from-left";
  const sign = direction === "from-right" || direction === "from-bottom" ? 1 : -1;

  if (!isEntering) {
    const exitPct = -eased * 100 * parallaxRatio * sign;
    const transform = isHorizontal
      ? `translate3d(${exitPct.toFixed(2)}%, 0, 0) scale(${(1 - eased * 0.02).toFixed(4)})`
      : `translate3d(0, ${exitPct.toFixed(2)}%, 0) scale(${(1 - eased * 0.02).toFixed(4)})`;

    return React.createElement(
      AbsoluteFill,
      { style: { overflow: "hidden", transform } },
      children,
      depthDim > 0 && p > 0.01
        ? React.createElement("div", {
            "aria-hidden": "true",
            style: {
              pointerEvents: "none",
              position: "absolute",
              inset: 0,
              background: "#000000",
              opacity: Number((eased * depthDim).toFixed(3)),
            },
          })
        : null
    );
  }

  const enterPct = (1 - eased) * 100 * sign;
  const transform = isHorizontal
    ? `translate3d(${enterPct.toFixed(2)}%, 0, 0)`
    : `translate3d(0, ${enterPct.toFixed(2)}%, 0)`;

  const dividerPosStyle: React.CSSProperties =
    direction === "from-right"
      ? { left: 0, top: 0, bottom: 0, width: 2 }
      : direction === "from-left"
        ? { right: 0, top: 0, bottom: 0, width: 2 }
        : direction === "from-bottom"
          ? { top: 0, left: 0, right: 0, height: 2 }
          : { bottom: 0, left: 0, right: 0, height: 2 };

  return React.createElement(
    AbsoluteFill,
    {
      style: {
        overflow: "hidden",
        transform,
        boxShadow:
          p > 0.02 && p < 0.98 ? "0 0 42px rgba(0, 0, 0, 0.42)" : undefined,
      },
    },
    children,
    p > 0.02 && p < 0.98
      ? React.createElement("div", {
          "aria-hidden": "true",
          style: {
            pointerEvents: "none",
            position: "absolute",
            background: dividerColor,
            ...dividerPosStyle,
          },
        })
      : null
  );
};

export function panelSlide(
  props?: PanelSlideProps
): TransitionPresentation<PanelSlideProps> {
  return {
    component: PanelSlideComponent,
    props: props ?? {},
  };
}

/* ============================================================================
 * 6. Context-Aware Transition Selector — Zero Back-to-Back Repetition
 * ========================================================================== */

export type TransitionSceneType =
  | "hook"
  | "compare"
  | "code"
  | "architecture"
  | "showcase"
  | "stat"
  | "editorial"
  | "outro"
  | "generic";

export interface SceneTransitionContext {
  theme?: CinemaTheme;
  direction?: CreativeDirectionName | VisualMood;
  sceneType?: TransitionSceneType;
  momentum?: MotionDirection;
}

export interface PickTransitionOptions {
  /** Previous transition used in the composition — strictly excluded to avoid repetition */
  previous?: TransitionName;
  /** Deterministic string seed for tie-breaking & directional variety */
  seed?: string;
  /** Active composition FPS for generating ready-to-use `timing` (default 30) */
  fps?: number;
  /** Optional custom transition duration at 30fps */
  framesAt30?: number;
}

export interface PickedTransition {
  name: TransitionName;
  presentation: TransitionPresentation<Record<string, unknown>>;
  timing: TransitionTiming;
  /** Recommended momentum vector to feed into `useMotionContinuity` on the incoming scene */
  enterMomentum: MotionDirection;
  /** Recommended momentum vector for the outgoing scene */
  exitMomentum: MotionDirection;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function buildPresentation(
  name: TransitionName,
  from: SceneTransitionContext,
  to: SceneTransitionContext,
  seedNum: number
): {
  presentation: TransitionPresentation<Record<string, unknown>>;
  enterMomentum: MotionDirection;
  exitMomentum: MotionDirection;
  defaultFramesAt30: number;
} {
  const rtlFlip = seedNum % 2 === 0;

  switch (name) {
    case "contrastFlip":
      return {
        presentation: contrastFlip({
          fromTheme: from.theme ?? "dark",
          toTheme: to.theme ?? "light",
        }),
        enterMomentum: "none",
        exitMomentum: "none",
        defaultFramesAt30: 8,
      };
    case "clipWipe": {
      const dir: ClipWipeDirection =
        to.sceneType === "stat"
          ? "from-bottom"
          : rtlFlip
            ? "from-right"
            : "from-left";
      return {
        presentation: clipWipe({ direction: dir }),
        enterMomentum: dir === "from-bottom" ? "up" : dir === "from-right" ? "left" : "right",
        exitMomentum: dir === "from-bottom" ? "up" : dir === "from-right" ? "left" : "right",
        defaultFramesAt30: 7,
      };
    }
    case "scalePush": {
      const mode = to.sceneType === "outro" ? "pull-out" : "push-in";
      return {
        presentation: scalePush({ mode }),
        enterMomentum: "none",
        exitMomentum: "none",
        defaultFramesAt30: 7,
      };
    }
    case "lightSweep": {
      const dir = rtlFlip ? "right-to-left" : "left-to-right";
      return {
        presentation: lightSweep({ direction: dir }),
        enterMomentum: dir === "right-to-left" ? "left" : "right",
        exitMomentum: dir === "right-to-left" ? "left" : "right",
        defaultFramesAt30: 8,
      };
    }
    case "panelSlide": {
      const dir = rtlFlip ? "from-right" : "from-left";
      return {
        presentation: panelSlide({ direction: dir }),
        enterMomentum: dir === "from-right" ? "left" : "right",
        exitMomentum: dir === "from-right" ? "left" : "right",
        defaultFramesAt30: 7,
      };
    }
    case "smartWhip":
    default: {
      const mode: SmartWhipMode = seedNum % 3 === 0 ? "zoom-through" : "directional-wipe";
      const dir: SmartWhipDirection = rtlFlip ? "from-right" : "from-left";
      return {
        presentation: smartWhip({ mode, direction: dir }),
        enterMomentum: mode === "zoom-through" ? "none" : dir === "from-right" ? "left" : "right",
        exitMomentum: mode === "zoom-through" ? "none" : dir === "from-right" ? "left" : "right",
        defaultFramesAt30: 7,
      };
    }
  }
}

/**
 * Selects the most appropriate transition between two scenes based on theme flip,
 * creative direction, and scene semantics while guaranteeing zero back-to-back repeats.
 */
export function pickContextTransition(
  fromContext: SceneTransitionContext,
  toContext: SceneTransitionContext,
  options: PickTransitionOptions = {}
): PickedTransition {
  const fps = options.fps ?? 30;
  const seedKey =
    options.seed ??
    `${fromContext.theme ?? "dark"}-${fromContext.sceneType ?? "generic"}-${toContext.theme ?? "dark"}-${toContext.sceneType ?? "generic"}`;
  const seedNum = hashSeed(seedKey);

  const candidates: TransitionName[] = [];

  // 1. Theme luminance flip -> contrastFlip first
  if (fromContext.theme && toContext.theme && fromContext.theme !== toContext.theme) {
    candidates.push("contrastFlip", "lightSweep", "clipWipe");
  }

  // 2. Scene semantic intent
  if (
    toContext.sceneType === "code" ||
    toContext.sceneType === "architecture" ||
    toContext.sceneType === "showcase"
  ) {
    candidates.push("scalePush", "panelSlide", "clipWipe");
  } else if (toContext.sceneType === "outro") {
    candidates.push("lightSweep", "scalePush", "contrastFlip");
  } else if (toContext.sceneType === "compare" || toContext.sceneType === "stat") {
    candidates.push("clipWipe", "panelSlide", "contrastFlip");
  } else if (fromContext.sceneType === "hook") {
    candidates.push("smartWhip", "lightSweep", "scalePush");
  }

  // 3. Creative direction affinity
  const dir = toContext.direction ?? fromContext.direction;
  if (dir === "bold-advertising" || dir === "ad-impact") {
    candidates.push("smartWhip", "lightSweep", "scalePush");
  } else if (dir === "futuristic-tech" || dir === "tech-env") {
    candidates.push("panelSlide", "clipWipe", "scalePush");
  } else if (dir === "editorial-minimal") {
    candidates.push("clipWipe", "panelSlide", "contrastFlip");
  } else if (dir === "documentary") {
    candidates.push("contrastFlip", "scalePush", "lightSweep");
  } else if (dir === "premium-light") {
    candidates.push("contrastFlip", "clipWipe", "panelSlide");
  } else {
    candidates.push("scalePush", "lightSweep", "panelSlide");
  }

  // Ensure full fallback pool
  const fallbackPool: TransitionName[] = [
    "clipWipe",
    "scalePush",
    "panelSlide",
    "lightSweep",
    "contrastFlip",
    "smartWhip",
  ];
  for (const item of fallbackPool) {
    if (!candidates.includes(item)) candidates.push(item);
  }

  // Filter out the previous transition to prevent back-to-back repetition
  const unique = candidates.filter((t, idx) => candidates.indexOf(t) === idx);
  const filtered = options.previous
    ? unique.filter((t) => t !== options.previous)
    : unique;

  const chosen = filtered[0] ?? "clipWipe";
  const built = buildPresentation(chosen, fromContext, toContext, seedNum);

  return {
    name: chosen,
    presentation: built.presentation,
    timing: transitionTiming(fps, options.framesAt30 ?? built.defaultFramesAt30),
    enterMomentum: built.enterMomentum,
    exitMomentum: built.exitMomentum,
  };
}
