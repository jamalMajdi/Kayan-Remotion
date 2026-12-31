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
  resolveKineticPacing,
  type CinemaTone,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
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
  StudioSurface,
  type DeviceFrameVariant,
  type UnderlineStyle,
} from "../components/cinema";

export interface HookKineticProps {
  theme?: SceneTheme;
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
 * Template #1 (v2.0 Cinema Polish): HookKineticScene
 * High-impact opening hook with MaskedText reveal, live SVG underline support,
 * AnimatedIcon badge (zero emojis), optional StudioSurface / DeviceFrame focal card,
 * and kinetic fast-entrance -> calm reading hold pacing.
 */
export const HookKineticScene: React.FC<HookKineticProps> = ({
  theme = "dark",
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
  const accentDelay = titleDelay + Math.round(pacing.fastEntrance * 0.9);
  const accentSpring = spring({
    frame: Math.max(0, frame - accentDelay),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const subDelay = accentDelay + Math.round(pacing.fastEntrance * 0.75);
  const subSpring = spring({
    frame: Math.max(0, frame - subDelay),
    fps,
    config: KAYAN_SPRINGS.cinemaGentle,
  });

  const previewDelay = subDelay + Math.round(pacing.fastEntrance * 0.5);
  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ?? (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={theme}
      accentHex={COLOR_PHILOSOPHY.accent.brand}
      cameraPreset="cinema"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex w-full flex-col items-center justify-center gap-7 text-center"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 140 : 0,
        }}
      >
        {stepBadge && (
          <div
            style={{
              opacity: Math.min(1, frame / Math.max(3, Math.round(pacing.fastEntrance * 0.6))),
              transform: `translate3d(0, ${((1 - badgeSpring) * -20).toFixed(1)}px, 0)`,
            }}
          >
            <StepBadgePill
              stepBadge={stepBadge}
              stepLabel={stepLabel}
              theme={theme}
            />
          </div>
        )}

        {/* Minimalist Glass Badge + AnimatedIcon (Zero Emojis) */}
        {badgeText && (
          <StudioSurface
            theme={theme}
            accent="brand"
            animateEntrance
            delayFrames={0}
            durationFrames={pacing.fastEntrance}
            radius={9999}
            padding="10px 26px"
            elevation="sm"
            sheen
          >
            <div className="inline-flex items-center gap-3.5">
              <AnimatedIcon
                icon={icon}
                tone={iconTone}
                theme={theme}
                size={28}
                capsule={false}
                glow={false}
                pulse={false}
                sheen={false}
                startFrame={0}
                durationFrames={pacing.fastEntrance}
              />
              <span
                style={{
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 32,
                  fontWeight: 800,
                  color: isLight ? KAYAN_COLORS.purple : neutral.ink,
                }}
              >
                {badgeText}
              </span>
            </div>
          </StudioSurface>
        )}

        {/* MaskedText Focal Headline (Arabic-safe RTL + optional live SVG underline) */}
        <MaskedText
          as="h1"
          text={headline}
          theme={theme}
          fontSize={devicePreview || surfaceContent ? 82 : 100}
          fontWeight={900}
          lineHeight={1.32}
          delayFrames={titleDelay}
          durationFrames={pacing.fastEntrance}
          underlinePhrase={underlinePhrase}
          underlineStyle={underlineStyle}
          underlineColor={COLOR_PHILOSOPHY.accent.brand}
          style={{
            textShadow: isLight
              ? "0 2px 0 rgba(15,23,42,0.08), 0 12px 26px rgba(15,23,42,0.08)"
              : "0 2px 0 rgba(49,46,129,0.7), 0 18px 46px rgba(0,0,0,0.72)",
          }}
        />

        {/* Restrained 15% Accent Focal Pill */}
        {accentWord && (
          <div
            className="relative overflow-hidden rounded-[24px] px-10 py-3.5 text-white"
            style={{
              opacity: interpolate(
                frame,
                [accentDelay, accentDelay + Math.max(4, Math.round(pacing.fastEntrance * 0.6))],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              ),
              transform: `translate3d(0, ${((1 - accentSpring) * 18).toFixed(1)}px, 0) scale(${(0.9 + 0.1 * accentSpring).toFixed(4)})`,
              background: `linear-gradient(135deg, ${KAYAN_COLORS.purple} 0%, ${KAYAN_COLORS.orange} 100%)`,
              boxShadow:
                "0 20px 50px rgba(108, 58, 237, 0.38), inset 0 1px 0 rgba(255,255,255,0.28)",
              fontFamily: KAYAN_FONTS.display,
              fontSize: devicePreview || surfaceContent ? 66 : 78,
              fontWeight: 900,
              lineHeight: 1.26,
            }}
          >
            {accentWord}
          </div>
        )}

        {/* Calm Subtext */}
        {subtext && (
          <p
            className="m-0 max-w-[820px]"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.44,
              color: neutral.inkSecondary,
              opacity: interpolate(
                frame,
                [subDelay, subDelay + Math.max(5, pacing.fastEntrance)],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              ),
              transform: `translate3d(0, ${((1 - subSpring) * 18).toFixed(1)}px, 0)`,
            }}
          >
            {subtext}
          </p>
        )}

        {/* Optional StudioSurface Focal Content */}
        {surfaceContent && (
          <StudioSurface
            theme={theme}
            accent="none"
            animateEntrance
            delayFrames={previewDelay}
            durationFrames={pacing.fastEntrance}
            style={{ width: "100%", marginTop: 8 }}
          >
            {surfaceContent}
          </StudioSurface>
        )}

        {/* Optional DeviceFrame Preview */}
        {devicePreview && (
          <div className="mt-2 flex w-full justify-center">
            <DeviceFrame
              variant={devicePreview.variant}
              theme={theme}
              url={devicePreview.url}
              height={devicePreview.height ?? (devicePreview.variant === "phone" ? 560 : 420)}
              width={devicePreview.variant === "phone" ? 360 : 820}
              enterDelayFrames={previewDelay}
              enterDurationFrames={pacing.fastEntrance}
            >
              {devicePreview.content}
            </DeviceFrame>
          </div>
        )}
      </div>
    </SceneShell>
  );
};
