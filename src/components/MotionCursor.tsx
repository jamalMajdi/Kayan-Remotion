import React from "react";
import { KAYAN_COLORS } from "../brand/tokens";

export interface Point2D {
  x: number;
  y: number;
}

export function evalQuadraticBezier(
  p0: Point2D,
  ctrl: Point2D,
  p1: Point2D,
  u: number
): Point2D {
  const k = Math.max(0, Math.min(1, u));
  const ik = 1 - k;
  return {
    x: ik * ik * p0.x + 2 * ik * k * ctrl.x + k * k * p1.x,
    y: ik * ik * p0.y + 2 * ik * k * ctrl.y + k * k * p1.y,
  };
}

interface MotionCursorProps {
  x?: number;
  y?: number;
  leftPct?: number;
  topPct?: number;
  opacity?: number;
  scale?: number;
  rippleProgress?: number;
  rippleColor?: string;
}

export const MotionCursor: React.FC<MotionCursorProps> = ({
  x = 0,
  y = 0,
  leftPct,
  topPct,
  opacity = 1,
  scale = 1,
  rippleProgress = 0,
  rippleColor = KAYAN_COLORS.orangeHi,
}) => {
  const showRipple = rippleProgress > 0.001 && rippleProgress < 0.999;

  return (
    <div
      className="pointer-events-none absolute z-30"
      style={{
        left: leftPct !== undefined ? `${leftPct}%` : "50%",
        top: topPct !== undefined ? `${topPct}%` : "55%",
        width: 0,
        height: 0,
        opacity,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
      }}
    >
      {/* Click Ripple Ring */}
      {showRipple && (
        <div
          className="pointer-events-none absolute rounded-full"
          style={{
            left: -36,
            top: -36,
            width: 72,
            height: 72,
            border: `4px solid ${rippleColor}`,
            boxShadow: `0 0 28px ${rippleColor}`,
            opacity: (1 - rippleProgress) * 0.95,
            transform: `scale(${(0.32 + rippleProgress * 1.95).toFixed(3)})`,
          }}
        />
      )}

      {/* High-Contrast Vector Pointer Cursor with Dynamic Drop Shadow */}
      <svg
        viewBox="0 0 42 48"
        width={58}
        height={66}
        style={{
          display: "block",
          transform: "translate(-5px, -4px)",
          filter: `drop-shadow(0 ${Math.round(8 + (1 - scale) * 16)}px ${Math.round(16 + scale * 4)}px rgba(15, 23, 42, 0.56))`,
        }}
      >
        <path
          d="M5 4 L5 37 L14 29.2 L20.4 42.2 L26.6 39.2 L20.2 26.2 L32.6 26.2 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
