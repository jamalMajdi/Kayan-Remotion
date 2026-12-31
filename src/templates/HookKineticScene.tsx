import React from "react";
import { Sparkles, type LucideIcon } from "lucide-react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_COLORS,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
  MOTION_EASING,
  resolveKineticPacing,
  type CinemaTone,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";
import {
  AnimatedIcon,
  DeviceFrame,
  MaskedText,
  ParallaxLayer,
  StudioSurface,
  type DeviceFrameVariant,
  type UnderlineStyle,
} from "../components/cinema";

export interface HookKineticProps {
  theme?: SceneTheme;
  mood?: VisualMood;
  stepBadge?: string;
  stepLabel?: string;
  badgeText?: string;
  headline: string;
  accentWord?: string;
  subtext?: string;
  captionClearance?: boolean;
  /** Optional top clearance in px when top captions are active */
  topClearancePx?: number;
  /** Optional Lucide icon for the opening badge (Zero-Emoji Policy) */
  icon?: LucideIcon;
  /** Tone for the opening AnimatedIcon */
  iconTone?: CinemaTone;
  /** Optional keyword inside `headline` to highlight with a live SVG underline */
  underlinePhrase?: string;
  /** Visual style for the live SVG underline */
  underlineStyle?: UnderlineStyle;
  /** Optional concise focal card rendered inside StudioSurface below headline */
  surfaceContent?: React.ReactNode;
  /** Optional DeviceFrame preview rendered cleanly below headline */
  devicePreview?: {
    variant: DeviceFrameVariant;
    url?: string;
    height?: number;
    content: React.ReactNode;
  };
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * Template #1 (v2.1 Visual Excellence): HookKineticScene
 * High-impact editorial opening with "ad-impact" key-light spotlight,
 * MaskedText kinetic headline + live SVG underline, AnimatedIcon badge,
 * subtle ParallaxLayer depth separation, and fast-entrance -> calm reading hold.
 */
export const HookKineticScene: React.FC<HookKineticProps> = ({
  theme = "dark",
  mood,
  stepBadge,
  stepLabel,
  badgeText = "قاعدة هندسية ذهبية",
  headline,
  accentWord,
  subtext,
  captionClearance = false,
  topClearancePx = 0,
  icon = Sparkles,
  iconTone = "brand",
  underlinePhrase,
  underlineStyle = "curved",
  surfaceContent,
  devicePreview,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLight = theme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const pacing = resolveKineticPacing(fps);

  const badgeSpring = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const titleDelay = Math.max(2, Math.round(pacing.fastEntrance * 0.35));
  const ruleDelay = titleDelay + Math.round(pacing.fastEntrance * 0.55);
  const accentDelay = titleDelay + Math.round(pacing.fastEntrance * 0.85);

  const ruleU = interpolate(
    frame,
    [ruleDelay, ruleDelay + pacing.fastEntrance],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );

  const accentSpring = spring({
    frame: Math.max(0, frame - accentDelay),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const subDelay = accentDelay + Math.round(pacing.fastEntrance * 0.7);
  const subSpring = spring({
    frame: Math.max(0, frame - subDelay),
    fps,
    config: KAYAN_SPRINGS.cinemaGentle,
  });

  const previewDelay = subDelay + Math.round(pacing.fastEntrance * 0.45);
  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  const resolvedMood: VisualMood =
    mood ?? (isLight ? "premium-light" : "ad-impact");

  return (
    <SceneShell
      theme={theme}
      mood={resolvedMood}
      accentHex={COLOR_PHILOSOPHY.accent.brand}
      cameraPreset="cinema"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex w-full flex-col items-center justify-center gap-6 text-center"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 140 : 0,
        }}
      >
        {stepBadge && (
          <div
            style={{
              opacity: Math.min(
                1,
                frame / Math.max(3, Math.round(pacing.fastEntrance * 0.6))
              ),
              transform: `translate3d(0, ${((1 - badgeSpring) * -18).toFixed(1)}px, 0)`,
            }}
          >
            <StepBadgePill
              stepBadge={stepBadge}
              stepLabel={stepLabel}
              theme={theme}
            />
          </div>
        )}

        {/* Minimalist Glass Badge + AnimatedIcon */}
        {badgeText && (
          <StudioSurface
            theme={theme}
            accent="brand"
            animateEntrance
            delayFrames={0}
            durationFrames={pacing.fastEntrance}
            radius={9999}
            padding="9px 24px"
            elevation="sm"
            sheen
          >
            <div className="inline-flex items-center gap-3">
              <AnimatedIcon
                icon={icon}
                tone={iconTone}
                theme={theme}
                size={26}
                capsule={false}
                glow={false}
                pulse={false}
                sheen={false}
                startFrame={0}
                durationFrames={pacing.fastEntrance}
              />
              <span
                dir="ltr"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 25,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  color: isLight ? KAYAN_COLORS.purple : neutral.ink,
                }}
              >
                {badgeText}
              </span>
            </div>
          </StudioSurface>
        )}

        {/* Focal Headline Plane (subtle parallax separation) */}
        <ParallaxLayer depth={0.18} travelY={18} style={{ width: "100%" }}>
          <MaskedText
            as="h1"
            text={headline}
            theme={theme}
            fontSize={devicePreview || surfaceContent ? 80 : 96}
            fontWeight={900}
            lineHeight={1.3}
            delayFrames={titleDelay}
            durationFrames={pacing.fastEntrance}
            underlinePhrase={underlinePhrase}
            underlineStyle={underlineStyle}
            underlineColor={COLOR_PHILOSOPHY.accent.brand}
            style={{
              textShadow: isLight
                ? "0 2px 0 rgba(15,23,42,0.06), 0 12px 26px rgba(15,23,42,0.08)"
                : "0 2px 0 rgba(49,46,129,0.55), 0 18px 46px rgba(0,0,0,0.72)",
            }}
          />
        </ParallaxLayer>

        {/* Crisp Editorial Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[2px] rounded-full"
          style={{
            width: 220,
            opacity: ruleU * 0.85,
            transform: `scaleX(${ruleU.toFixed(4)})`,
            background: `linear-gradient(90deg, transparent, ${KAYAN_COLORS.purple} 30%, ${KAYAN_COLORS.orange} 70%, transparent)`,
          }}
        />

        {/* Restrained 15% Accent Focal Pill */}
        {accentWord && (
          <ParallaxLayer depth={0.28} travelY={18}>
            <div
              className="relative overflow-hidden rounded-[22px] px-9 py-3 text-white"
              style={{
                opacity: interpolate(
                  frame,
                  [
                    accentDelay,
                    accentDelay +
                      Math.max(4, Math.round(pacing.fastEntrance * 0.6)),
                  ],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                ),
                transform: `translate3d(0, ${((1 - accentSpring) * 16).toFixed(1)}px, 0) scale(${(0.92 + 0.08 * accentSpring).toFixed(4)})`,
                background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
                boxShadow:
                  "0 18px 48px rgba(108, 58, 237, 0.36), inset 0 1px 0 rgba(255,255,255,0.28)",
                fontFamily: KAYAN_FONTS.display,
                fontSize: devicePreview || surfaceContent ? 60 : 72,
                fontWeight: 900,
                lineHeight: 1.24,
              }}
            >
              {accentWord}
            </div>
          </ParallaxLayer>
        )}

        {/* Calm Subtext */}
        {subtext && (
          <p
            className="m-0 max-w-[780px]"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 36,
              fontWeight: 700,
              lineHeight: 1.44,
              color: neutral.inkSecondary,
              opacity: interpolate(
                frame,
                [subDelay, subDelay + Math.max(5, pacing.fastEntrance)],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              ),
              transform: `translate3d(0, ${((1 - subSpring) * 16).toFixed(1)}px, 0)`,
            }}
          >
            {subtext}
          </p>
        )}

        {/* Optional StudioSurface Focal Content (closer foreground depth plane) */}
        {surfaceContent && (
          <ParallaxLayer depth={0.34} travelY={20} style={{ width: "100%" }}>
            <StudioSurface
              theme={theme}
              accent="none"
              animateEntrance
              delayFrames={previewDelay}
              durationFrames={pacing.fastEntrance}
              padding="22px 26px"
              style={{ width: "100%", marginTop: 6 }}
            >
              {surfaceContent}
            </StudioSurface>
          </ParallaxLayer>
        )}

        {/* Optional DeviceFrame Preview */}
        {devicePreview && (
          <ParallaxLayer depth={0.34} travelY={20} style={{ width: "100%" }}>
            <div className="mt-2 flex w-full justify-center">
              <DeviceFrame
                variant={devicePreview.variant}
                theme={theme}
                url={devicePreview.url}
                height={
                  devicePreview.height ??
                  (devicePreview.variant === "phone" ? 540 : 400)
                }
                width={devicePreview.variant === "phone" ? 350 : 800}
                enterDelayFrames={previewDelay}
                enterDurationFrames={pacing.fastEntrance}
              >
                {devicePreview.content}
              </DeviceFrame>
            </div>
          </ParallaxLayer>
        )}
      </div>
    </SceneShell>
  );
};
