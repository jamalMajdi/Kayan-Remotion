import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  MOTION_EASING,
  MOTION_INTENSITY,
  type MotionIntensity,
} from "../../brand/tokens";

export interface ParallaxLayerProps {
  children: React.ReactNode;
  /**
   * Depth factor relative to camera focal plane:
   * - Negative (`-0.4` .. `-0.1`): distant background plane (moves slower / counter)
   * - `0`: anchor plane
   * - Positive (`0.15` .. `0.5`): closer foreground focal plane (subtle parallax lift)
   */
  depth?: number;
  /** Vertical drift span in px across the scene (default 22px) */
  travelY?: number;
  /** Optional subtle horizontal drift span in px across the scene (default 0) */
  travelX?: number;
  /** Motion intensity multiplier */
  intensity?: MotionIntensity;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * KAYAN Cinema v2.1 — ParallaxLayer
 * Lightweight CPU-only depth separation plane driven deterministically by
 * `useCurrentFrame()` and `durationInFrames`. Pure CSS `translate3d`, zero GPU cost.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  depth = 0.25,
  travelY = 22,
  travelX = 0,
  intensity = "balanced",
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const motion = MOTION_INTENSITY[intensity];

  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = interpolate(frame, [0, safeDur], [-0.5, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASING.linear,
  });

  const dx = progress * travelX * depth * motion.travelScale;
  const dy = -progress * travelY * depth * motion.travelScale;

  const parallaxTransform =
    Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05
      ? `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`
      : undefined;
  const combinedTransform = [parallaxTransform, style?.transform]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={className}
      style={{
        ...style,
        transform: combinedTransform || undefined,
      }}
    >
      {children}
    </div>
  );
};
