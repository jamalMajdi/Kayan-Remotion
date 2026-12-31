import React, { useId } from "react";
import {
  linearTiming,
  type TransitionPresentation,
  type TransitionPresentationComponentProps,
  type TransitionTiming,
} from "@remotion/transitions";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  KINETIC_PACING,
  MOTION_EASING,
  MOTION_INTENSITY,
  scaleFramesFrom30,
  type MotionIntensity,
} from "../../brand/tokens";

export type SmartWhipMode = "directional-wipe" | "zoom-through";
export type SmartWhipDirection =
  | "from-right"
  | "from-left"
  | "from-top"
  | "from-bottom";

export interface SmartWhipProps extends Record<string, unknown> {
  /** Transition style: directional whip wipe or cinematic zoom-through */
  mode?: SmartWhipMode;
  /** Wipe direction (used for `mode="directional-wipe"`) */
  direction?: SmartWhipDirection;
  /** Multiplier for whip travel / zoom punch (default 1.0) */
  strength?: number;
  /** Maximum directional motion blur in px at transition midpoint (strictly 0 outside transition) */
  maxBlurPx?: number;
  /** Motion intensity preset */
  intensity?: MotionIntensity;
}

const SmartWhipPresentationComponent: React.FC<
  TransitionPresentationComponentProps<SmartWhipProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const filterId = useId().replace(/:/g, "");

  const mode = passedProps.mode ?? "directional-wipe";
  const direction = passedProps.direction ?? "from-right";
  const strength = passedProps.strength ?? 1;
  const maxBlurPx = passedProps.maxBlurPx ?? 12;
  const intensity = passedProps.intensity ?? "balanced";
  const motion = MOTION_INTENSITY[intensity];

  const isEntering = presentationDirection === "entering";
  const p = Math.max(0, Math.min(1, presentationProgress));
  const eased = MOTION_EASING.cinemaWhip(p);

  // Bell-curve blur envelope: strictly 0 at p=0 and p=1 -> ZERO permanent blur on static scenes
  const isActiveWindow = p > 0.02 && p < 0.98;
  const blurEnvelope = isActiveWindow ? Math.sin(Math.PI * p) : 0;
  const blurPx =
    blurEnvelope * maxBlurPx * strength * motion.blurScale;
  const applyDirectionalBlur = blurPx > 0.25;

  let transform: string | undefined;
  let opacity = 1;
  let blurX = 0;
  let blurY = 0;

  if (mode === "zoom-through") {
    const zoomPunch = 0.22 * strength * motion.scaleDelta;
    if (isEntering) {
      const scale = interpolate(eased, [0, 1], [1 - zoomPunch * 0.72, 1]);
      transform = `scale(${scale.toFixed(4)})`;
      opacity = interpolate(p, [0, 0.35], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else {
      const scale = interpolate(eased, [0, 1], [1, 1 + zoomPunch]);
      transform = `scale(${scale.toFixed(4)})`;
      opacity = interpolate(p, [0.55, 1], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    blurX = blurPx * 0.55;
    blurY = blurPx * 0.55;
  } else {
    const isHorizontal = direction === "from-right" || direction === "from-left";
    const sign =
      direction === "from-right" || direction === "from-bottom" ? 1 : -1;
    const travelPct = 100 * Math.min(1.15, Math.max(0.85, strength));

    const offsetPct = isEntering
      ? (1 - eased) * travelPct * sign
      : -eased * travelPct * sign;

    transform = isHorizontal
      ? `translate3d(${offsetPct.toFixed(2)}%, 0, 0)`
      : `translate3d(0, ${offsetPct.toFixed(2)}%, 0)`;

    blurX = isHorizontal ? blurPx : 0;
    blurY = isHorizontal ? 0 : blurPx;
  }

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
      }}
    >
      {/* Mount lightweight SVG directional blur ONLY during active transition midpoint */}
      {applyDirectionalBlur && (
        <svg
          aria-hidden="true"
          width={0}
          height={0}
          style={{ position: "absolute", pointerEvents: "none" }}
        >
          <defs>
            <filter id={`whip-${filterId}`}>
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`}
              />
            </filter>
          </defs>
        </svg>
      )}

      <AbsoluteFill
        style={{
          transform,
          opacity,
          filter: applyDirectionalBlur ? `url(#whip-${filterId})` : undefined,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Factory creating a verified `@remotion/transitions` `TransitionPresentation`
 * for `<TransitionSeries.Transition presentation={smartWhip(...)} timing={smartWhipTiming(fps)} />`.
 */
export function smartWhip(
  props?: SmartWhipProps
): TransitionPresentation<SmartWhipProps> {
  return {
    component: SmartWhipPresentationComponent,
    props: props ?? {},
  };
}

/**
 * Returns FPS-scaled `TransitionTiming` obeying the v2.0 6–8 frame @ 30fps reference window.
 */
export function smartWhipTiming(
  fps: number,
  framesAt30: number = KINETIC_PACING.transition.defaultFramesAt30
): TransitionTiming {
  const clampedAt30 = Math.max(
    KINETIC_PACING.transition.minFramesAt30,
    Math.min(KINETIC_PACING.transition.maxFramesAt30, framesAt30)
  );
  return linearTiming({
    durationInFrames: scaleFramesFrom30(clampedAt30, fps),
  });
}

export interface SmartWhipTransitionProps extends SmartWhipProps {
  children: React.ReactNode;
  /** Duration of whip-in in frames (defaults to FPS-scaled 7 frames @ 30fps) */
  inDurationFrames?: number;
  /** Optional duration of whip-out at the end of the Sequence (0 disables whip-out) */
  outDurationFrames?: number;
}

/**
 * KAYAN Cinema v2.0 — SmartWhipTransition (Standalone Wrapper)
 * Wraps a scene with a crisp whip-in (and optional whip-out) using directional motion blur
 * strictly inside the 6–8 frame transition window. Settled content stays 100% sharp.
 */
export const SmartWhipTransition: React.FC<SmartWhipTransitionProps> = ({
  children,
  mode = "directional-wipe",
  direction = "from-right",
  strength = 1,
  maxBlurPx = 12,
  intensity = "balanced",
  inDurationFrames,
  outDurationFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const filterId = useId().replace(/:/g, "");

  const motion = MOTION_INTENSITY[intensity];
  const inDur =
    inDurationFrames ??
    scaleFramesFrom30(KINETIC_PACING.transition.defaultFramesAt30, fps);
  const outDur = outDurationFrames;

  const isIn = inDur > 0 && frame < inDur;
  const isOut =
    outDur > 0 && frame >= Math.max(inDur, durationInFrames - outDur);

  // Outside the 6–8 frame transition edges: render children completely untouched and 100% sharp
  if (!isIn && !isOut) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const p = isIn
    ? interpolate(frame, [0, Math.max(1, inDur)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(
        frame,
        [Math.max(0, durationInFrames - outDur), durationInFrames],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );

  const eased = MOTION_EASING.cinemaWhip(p);
  const blurEnvelope = p > 0.02 && p < 0.98 ? Math.sin(Math.PI * p) : 0;
  const blurPx = blurEnvelope * maxBlurPx * strength * motion.blurScale;
  const applyBlur = blurPx > 0.25;

  let transform: string;
  let opacity = 1;
  let blurX = 0;
  let blurY = 0;

  if (mode === "zoom-through") {
    const zoomPunch = 0.22 * strength * motion.scaleDelta;
    if (isIn) {
      transform = `scale(${interpolate(eased, [0, 1], [1 - zoomPunch * 0.72, 1]).toFixed(4)})`;
      opacity = interpolate(p, [0, 0.35], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else {
      transform = `scale(${interpolate(eased, [0, 1], [1, 1 + zoomPunch]).toFixed(4)})`;
      opacity = interpolate(p, [0.55, 1], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    blurX = blurPx * 0.55;
    blurY = blurPx * 0.55;
  } else {
    const isHorizontal = direction === "from-right" || direction === "from-left";
    const sign =
      direction === "from-right" || direction === "from-bottom" ? 1 : -1;
    const travelPct = 100 * Math.min(1.15, Math.max(0.85, strength));
    const offsetPct = isIn
      ? (1 - eased) * travelPct * sign
      : -eased * travelPct * sign;

    transform = isHorizontal
      ? `translate3d(${offsetPct.toFixed(2)}%, 0, 0)`
      : `translate3d(0, ${offsetPct.toFixed(2)}%, 0)`;

    blurX = isHorizontal ? blurPx : 0;
    blurY = isHorizontal ? 0 : blurPx;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {applyBlur && (
        <svg
          aria-hidden="true"
          width={0}
          height={0}
          style={{ position: "absolute", pointerEvents: "none" }}
        >
          <defs>
            <filter id={`whip-wrap-${filterId}`}>
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`}
              />
            </filter>
          </defs>
        </svg>
      )}

      <AbsoluteFill
        style={{
          transform,
          opacity,
          filter: applyBlur ? `url(#whip-wrap-${filterId})` : undefined,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
