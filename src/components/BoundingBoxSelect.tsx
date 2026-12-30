import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";
import { evalQuadraticBezier, MotionCursor } from "./MotionCursor";

interface BoundingBoxSelectProps {
  word: string;
  badgeText?: string;
  cursorStartFrame?: number;
  dragStartFrame?: number;
  dragEndFrame?: number;
}

/**
 * Anchor-locked 4-handle glowing Bounding Box bound directly to its Arabic target word
 * (`position: relative; display: inline-block`) with zero drift and curved-path SVG cursor drag.
 */
export const BoundingBoxSelect: React.FC<BoundingBoxSelectProps> = ({
  word,
  badgeText = "FREE 100%",
  cursorStartFrame = 10,
  dragStartFrame = 28,
  dragEndFrame = 62,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const approachU = interpolate(frame, [cursorStartFrame, dragStartFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const dragU = interpolate(frame, [dragStartFrame, dragEndFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const exitStart = dragEndFrame + 10;
  const exitEnd = dragEndFrame + 28;
  const exitU = interpolate(frame, [exitStart, exitEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const snapSpring = spring({
    frame: Math.max(0, frame - dragEndFrame),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  const snapPulse =
    frame >= dragEndFrame && frame <= dragEndFrame + 16
      ? Math.sin(((frame - dragEndFrame) / 16) * Math.PI)
      : 0;

  const rippleU = interpolate(frame, [dragEndFrame, dragEndFrame + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let leftPct = 0;
  let topPct = 0;
  let offsetX = 0;
  let offsetY = 0;

  if (frame < dragStartFrame) {
    const pt = evalQuadraticBezier(
      { x: 220, y: 175 },
      { x: -75, y: 135 },
      { x: 0, y: 0 },
      approachU
    );
    offsetX = pt.x;
    offsetY = pt.y;
  } else {
    leftPct = dragU * 100;
    topPct = dragU * 100;
    if (exitU > 0.001) {
      const ex = evalQuadraticBezier(
        { x: 0, y: 0 },
        { x: 95, y: -26 },
        { x: 195, y: 120 },
        exitU
      );
      offsetX = ex.x;
      offsetY = ex.y;
    }
  }

  const cursorOpacity =
    interpolate(frame, [cursorStartFrame, cursorStartFrame + 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    (1 - exitU);

  const cursorScale =
    frame >= dragStartFrame && frame <= dragEndFrame
      ? 0.9
      : 1 - snapPulse * 0.14;

  const boxOpacity = Math.min(1, dragU * 5);

  // Subtle metallic sheen sweeping across the word right after snap
  const sheenU = interpolate(frame, [dragEndFrame, dragEndFrame + 32], [-120, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const handleStyle: React.CSSProperties = {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 5,
    background: "#FFFFFF",
    border: `3.5px solid ${KAYAN_COLORS.orange}`,
    boxShadow: `0 0 18px rgba(225, 75, 34, 0.92), 0 0 8px rgba(255, 255, 255, 0.85)`,
  };

  return (
    <span
      className="relative inline-block"
      style={{
        padding: "0 10px",
        marginTop: 18,
      }}
    >
      {/* Layered 3D Arabic Target Word */}
      <span
        className="relative z-10 inline-block"
        style={{
          color: "#FFFFFF",
          textShadow:
            "0 2px 0 #4C1D95, 0 5px 0 #2E1065, 0 9px 0 #1A0B3B, 0 18px 42px rgba(108, 58, 237, 0.65)",
        }}
      >
        {word}
      </span>

      {/* Anchor-Locked Bounding Box Container (Zero Drift!) */}
      <span
        className="pointer-events-none absolute"
        style={{
          inset: "-10px -16px",
          zIndex: 15,
        }}
      >
        <span
          className="absolute overflow-visible rounded-2xl"
          style={{
            left: 0,
            top: 0,
            width: `${(dragU * 100).toFixed(2)}%`,
            height: `${(dragU * 100).toFixed(2)}%`,
            opacity: boxOpacity,
            border: `4px solid ${KAYAN_COLORS.purpleHi}`,
            background:
              "linear-gradient(135deg, rgba(108, 58, 237, 0.22) 0%, rgba(225, 75, 34, 0.14) 100%)",
            boxShadow:
              "0 0 42px rgba(108, 58, 237, 0.60), inset 0 0 28px rgba(225, 75, 34, 0.18)",
            transform: `scale(${(1 + snapPulse * 0.045).toFixed(4)})`,
          }}
        >
          {/* Specular sheen flash inside selection box */}
          <span
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
            style={{ opacity: frame >= dragEndFrame ? 0.55 : 0 }}
          >
            <span
              className="absolute inset-y-0 w-24"
              style={{
                background:
                  "linear-gradient(105deg, transparent, rgba(255,255,255,0.55), transparent)",
                transform: `translateX(${sheenU}%) skewX(-18deg)`,
              }}
            />
          </span>

          {/* 4 Glowing Corner Handles */}
          <span style={{ ...handleStyle, top: -10, left: -10 }} />
          <span style={{ ...handleStyle, top: -10, right: -10 }} />
          <span style={{ ...handleStyle, bottom: -10, left: -10 }} />
          <span style={{ ...handleStyle, bottom: -10, right: -10 }} />

          {/* FREE 100% Tag cleanly positioned below box (zero collision with upper headline) */}
          {badgeText && (
            <span
              dir="ltr"
              className="absolute whitespace-nowrap rounded-full text-white"
              style={{
                bottom: -48,
                left: 12,
                padding: "5px 18px",
                background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 21,
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: "0.08em",
                textShadow: "none",
                boxShadow: "0 10px 26px rgba(108, 58, 237, 0.55)",
                opacity: interpolate(
                  frame,
                  [dragEndFrame, dragEndFrame + 10],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                ),
                transform: `scale(${(0.58 + 0.42 * snapSpring).toFixed(3)})`,
              }}
            >
              {badgeText}
            </span>
          )}
        </span>

        {/* Curved-Path SVG Mouse Cursor locked to box drag corner */}
        <MotionCursor
          x={offsetX}
          y={offsetY}
          leftPct={leftPct}
          topPct={topPct}
          opacity={cursorOpacity}
          scale={cursorScale}
          rippleProgress={rippleU}
          rippleColor={KAYAN_COLORS.orangeHi}
        />
      </span>
    </span>
  );
};
