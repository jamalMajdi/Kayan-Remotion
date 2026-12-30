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

interface CommentCtaBoxProps {
  placeholder?: string;
  typedWord?: string;
  sendLabel?: string;
  sentLabel?: string;
  confirmTitle?: string;
  confirmSub?: string;
  confirmPill?: string;
  boxInFrame?: number;
  typeStartFrame?: number;
  typeStepFrames?: number;
  cursorStartFrame?: number;
  clickFrame?: number;
  confirmFrame?: number;
}

/**
 * Interactive Arabic Comment CTA Box:
 * - 100% Connected Arabic typing via `word.slice(0, count)` on a single text node (ZERO split spans!).
 * - Curved Bezier SVG cursor presses Send button (`scale(0.92)` + green success flash).
 * - Paper-plane icon disappears COMPLETELY when state switches to `تم ✓`.
 * - Confirmation DM card springs in smoothly below with gentle continuous breathing.
 */
export const CommentCtaBox: React.FC<CommentCtaBoxProps> = ({
  placeholder = "اكتب «خطة»...",
  typedWord = "خطة",
  sendLabel = "إرسال",
  sentLabel = "تم ✓",
  confirmTitle = "توصلك على الخاص فوراً",
  confirmSub = "ملف الميزانية · ميزات MVP · الجدول الزمني",
  confirmPill = "DM SENT ✓",
  boxInFrame = 16,
  typeStartFrame = 54,
  typeStepFrames = 18,
  cursorStartFrame = 116,
  clickFrame = 156,
  confirmFrame = 174,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boxSpring = spring({
    frame: Math.max(0, frame - boxInFrame),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const boxOpacity = interpolate(frame, [boxInFrame, boxInFrame + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 100% Connected Arabic Typing — single slice on one string (NEVER split into character spans!)
  const chars = Array.from(typedWord);
  const charCount =
    frame < typeStartFrame
      ? 0
      : Math.min(
          chars.length,
          Math.floor((frame - typeStartFrame) / typeStepFrames) + 1
        );
  const visibleText = chars.slice(0, charCount).join("");

  const isTypingWindow = frame >= boxInFrame + 10 && frame < clickFrame;
  const caretOpacity = isTypingWindow
    ? Math.floor((frame / fps) * 5.2) % 2 === 0
      ? 1
      : 0.14
    : 0;

  // Curved Bezier approach -> real click press -> smooth exit
  const cursorInU = interpolate(
    frame,
    [cursorStartFrame, clickFrame - 3],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const cursorOutU = interpolate(
    frame,
    [clickFrame + 24, clickFrame + 52],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    }
  );

  const cursorPos =
    cursorOutU > 0.001
      ? evalQuadraticBezier(
          { x: 0, y: 0 },
          { x: 110, y: 95 },
          { x: 250, y: 195 },
          cursorOutU
        )
      : evalQuadraticBezier(
          { x: 390, y: 215 },
          { x: 220, y: -58 },
          { x: 0, y: 0 },
          cursorInU
        );

  const cursorOpacity =
    interpolate(frame, [cursorStartFrame, cursorStartFrame + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    (1 - cursorOutU);

  const clickDt = frame - clickFrame;
  const pressPulse =
    clickDt >= 0 && clickDt <= 16 ? Math.sin((clickDt / 16) * Math.PI) : 0;
  const isSent = clickDt >= 5;

  const rippleU = interpolate(frame, [clickFrame, clickFrame + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const flashU = interpolate(frame, [clickFrame, clickFrame + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flashOpacity =
    flashU > 0 && flashU < 1 ? Math.sin(flashU * Math.PI) * 0.95 : 0;

  // Confirmation DM Card
  const confLocal = Math.max(0, frame - confirmFrame);
  const confSpring = spring({
    frame: confLocal,
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const confOpacity = interpolate(
    frame,
    [confirmFrame, confirmFrame + 12],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const confBreathe = 1 + Math.sin((confLocal / fps) * 3.4) * 0.013;

  return (
    <div className="flex w-full flex-col items-center gap-12">
      {/* Interactive Comment Card */}
      <div
        dir="rtl"
        className="relative flex w-[880px] items-center gap-5 rounded-[34px] bg-white p-[26px]"
        style={{
          opacity: boxOpacity,
          border: "2.5px solid rgba(108, 58, 237, 0.34)",
          boxShadow:
            "0 28px 74px rgba(15, 23, 42, 0.12), 0 0 0 6px rgba(108, 58, 237, 0.06)",
          transform: `translate3d(0, ${((1 - boxSpring) * 44).toFixed(1)}px, 0) scale(${(0.92 + 0.08 * boxSpring).toFixed(4)})`,
        }}
      >
        {/* User Avatar */}
        <div
          className="flex h-[78px] w-[78px] shrink-0 items-center justify-center rounded-full"
          style={{
            background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
            boxShadow: "0 10px 26px rgba(108, 58, 237, 0.34)",
          }}
        >
          <svg
            viewBox="0 0 36 36"
            width={38}
            height={38}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          >
            <circle cx="18" cy="13" r="6" />
            <path d="M7 30c2-6 7-9 11-9s9 3 11 9" />
          </svg>
        </div>

        {/* Input Field Pill */}
        <div
          className="relative flex h-[98px] flex-1 items-center justify-start overflow-hidden rounded-[24px] px-7"
          style={{
            background: "#F1F5F9",
            border: "2px solid rgba(15, 23, 42, 0.12)",
          }}
        >
          {charCount === 0 && (
            <span
              className="pointer-events-none absolute right-7 whitespace-nowrap"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 40,
                fontWeight: 600,
                color: "#94A3B8",
              }}
            >
              {placeholder}
            </span>
          )}

          <span className="inline-flex items-center gap-1">
            <span
              dir="rtl"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 50,
                fontWeight: 900,
                color: KAYAN_COLORS.lightInk,
                lineHeight: 1.2,
                whiteSpace: "pre",
              }}
            >
              {visibleText}
            </span>
            <span
              className="inline-block shrink-0 rounded-full"
              style={{
                width: 5,
                height: 54,
                background: KAYAN_COLORS.purple,
                boxShadow: "0 0 14px rgba(108, 58, 237, 0.75)",
                opacity: caretOpacity,
              }}
            />
          </span>
        </div>

        {/* Send Button + Anchor-Locked Mouse Cursor */}
        <div className="relative shrink-0">
          <div
            className="relative flex h-[98px] min-w-[206px] items-center justify-center gap-3 rounded-[24px] px-7 text-white"
            style={{
              background: isSent
                ? `linear-gradient(135deg, ${KAYAN_COLORS.successDark} 0%, ${KAYAN_COLORS.success} 100%)`
                : `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
              boxShadow: isSent
                ? "0 16px 40px rgba(34, 197, 94, 0.44)"
                : "0 16px 38px rgba(225, 75, 34, 0.36)",
              fontFamily: KAYAN_FONTS.display,
              fontSize: 38,
              fontWeight: 900,
              transform: `scale(${(1 - pressPulse * 0.08).toFixed(4)})`,
            }}
          >
            <span>{isSent ? sentLabel : sendLabel}</span>

            {/* Paper-Plane Icon: REMOVED COMPLETELY once state switches to تم ✓ */}
            {!isSent && (
              <svg
                viewBox="0 0 24 24"
                width={30}
                height={30}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 2L11 13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}

            {/* Success Flash Ring */}
            <div
              className="pointer-events-none absolute rounded-[30px]"
              style={{
                inset: -10,
                border: `4px solid ${KAYAN_COLORS.success}`,
                boxShadow: "0 0 40px rgba(34, 197, 94, 0.80)",
                opacity: flashOpacity,
                transform: `scale(${(0.96 + flashU * 0.12).toFixed(3)})`,
              }}
            />
          </div>

          <MotionCursor
            x={cursorPos.x}
            y={cursorPos.y}
            leftPct={50}
            topPct={56}
            opacity={cursorOpacity}
            scale={1 - pressPulse * 0.15}
            rippleProgress={rippleU}
            rippleColor={KAYAN_COLORS.success}
          />
        </div>
      </div>

      {/* Quick DM Confirmation Card */}
      <div
        dir="rtl"
        className="flex w-[880px] items-center justify-between gap-4 rounded-[30px] bg-white px-[30px] py-[26px]"
        style={{
          opacity: confOpacity,
          border: "2.5px solid rgba(34, 197, 94, 0.56)",
          boxShadow:
            "0 24px 62px rgba(22, 163, 74, 0.14), 0 12px 30px rgba(15, 23, 42, 0.08)",
          transform: `translate3d(0, ${((1 - confSpring) * 48).toFixed(1)}px, 0) scale(${((0.90 + 0.10 * confSpring) * confBreathe).toFixed(4)})`,
        }}
      >
        <div className="flex min-w-0 items-center gap-5">
          <div
            className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-[22px]"
            style={{
              background: `linear-gradient(135deg, ${KAYAN_COLORS.successDark} 0%, ${KAYAN_COLORS.success} 100%)`,
              boxShadow: "0 12px 30px rgba(34, 197, 94, 0.45)",
            }}
          >
            <svg
              viewBox="0 0 36 36"
              width={40}
              height={40}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 18.5L15 25.5L28.5 11.5" />
            </svg>
          </div>

          <div className="flex flex-col gap-1.5 text-right">
            <div className="inline-flex items-center gap-3 whitespace-nowrap">
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 38,
                  fontWeight: 900,
                  color: KAYAN_COLORS.lightInk,
                  lineHeight: 1.25,
                }}
              >
                {confirmTitle}
              </span>
              <span
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
                  boxShadow: "0 6px 16px rgba(108, 58, 237, 0.34)",
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width={23}
                  height={23}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="6" width="18" height="13" rx="3" />
                  <path d="M4 8l8 5.5L20 8" />
                </svg>
              </span>
            </div>
            <p
              className="m-0 whitespace-nowrap"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 25,
                fontWeight: 600,
                color: KAYAN_COLORS.lightMuted,
              }}
            >
              {confirmSub}
            </p>
          </div>
        </div>

        <span
          dir="ltr"
          className="shrink-0 whitespace-nowrap rounded-full px-5 py-2"
          style={{
            background: "rgba(22, 163, 74, 0.12)",
            border: "1.5px solid rgba(34, 197, 94, 0.55)",
            color: "#15803D",
            fontFamily: KAYAN_FONTS.mono,
            fontSize: 22,
            fontWeight: 800,
          }}
        >
          {confirmPill}
        </span>
      </div>
    </div>
  );
};
