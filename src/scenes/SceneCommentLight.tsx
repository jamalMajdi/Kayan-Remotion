import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";
import { CommentCtaBox } from "../components/CommentCtaBox";
import { LightContrastFrame } from "../components/LightContrastFrame";

/**
 * Scene 2 (3.20 - 7.90s): High-contrast white LightContrastFrame
 * Title: "خطة تسعير وتطوير تطبيقك" -> Connected Arabic typing "خطة" ->
 * Real cursor click -> Paper-plane disappears & switches to green "تم ✓" ->
 * DM Confirmation card "توصلك على الخاص فوراً" + "DM SENT ✓".
 */
export const SceneCommentLight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle push-in to keep the light frame feeling cinematically alive
  const camScale = interpolate(frame, [0, 297], [1.0, 1.024], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headLocal = Math.max(0, frame - 10);
  const headSpring = spring({
    frame: headLocal,
    fps,
    config: KAYAN_SPRINGS.snappy,
  });
  const headOpacity = interpolate(frame, [10, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <LightContrastFrame enableCameraZoom={false} safeZoneMode="symmetric">
      <div
        className="flex w-full flex-col items-center justify-center gap-12"
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      >
        {/* Top Sharp Header */}
        <div
          className="flex flex-col items-center gap-4 text-center"
          style={{
            opacity: headOpacity,
            transform: `translate3d(0, ${((1 - headSpring) * -32).toFixed(1)}px, 0)`,
          }}
        >
          <div
            className="inline-flex items-center gap-3 rounded-full px-7 py-2.5"
            style={{
              background: "rgba(108, 58, 237, 0.10)",
              border: "1.5px solid rgba(108, 58, 237, 0.36)",
              color: KAYAN_COLORS.purple,
              fontFamily: KAYAN_FONTS.display,
              fontSize: 32,
              fontWeight: 800,
            }}
          >
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{
                background: KAYAN_COLORS.orange,
                boxShadow: "0 0 12px rgba(225, 75, 34, 0.75)",
              }}
            />
            <span>تخطيط تطبيقك فوراً</span>
          </div>

          <h2
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 88,
              fontWeight: 900,
              lineHeight: 1.24,
              color: KAYAN_COLORS.lightInk,
            }}
          >
            خطة تسعير وتطوير تطبيقك
          </h2>

          <p
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 40,
              fontWeight: 700,
              color: KAYAN_COLORS.lightMuted,
            }}
          >
            اكتب الكلمة في التعليقات
          </p>
        </div>

        {/* Interactive Comment Box + DM Confirmation */}
        <CommentCtaBox
          placeholder="اكتب «خطة»..."
          typedWord="خطة"
          sendLabel="إرسال"
          sentLabel="تم ✓"
          confirmTitle="توصلك على الخاص فوراً"
          confirmSub="ملف الميزانية · ميزات MVP · الجدول الزمني"
          confirmPill="DM SENT ✓"
          boxInFrame={24}
          typeStartFrame={60}
          typeStepFrames={18}
          cursorStartFrame={120}
          clickFrame={162}
          confirmFrame={182}
        />
      </div>
    </LightContrastFrame>
  );
};
