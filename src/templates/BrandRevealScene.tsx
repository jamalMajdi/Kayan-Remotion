import React from "react";
import { evolvePath } from "@remotion/paths";
import { Sparkles } from "lucide-react";
import {
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KayanLogo } from "../brand/KayanLogo";
import {
  COLOR_PHILOSOPHY,
  KAYAN_BRAND,
  KAYAN_COLORS,
  KAYAN_FONTS,
  MOTION_EASING,
  resolveKineticPacing,
  type CreativeDirectionName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { getCreativeDirection, resolveCreativeVariation } from "../brand/presets";
import { SceneShell, type SceneTheme } from "../components/SceneShell";
import {
  AnimatedIcon,
  MaskedText,
  ParallaxLayer,
  useBeatMotion,
} from "../components/cinema";

export interface BrandRevealProps {
  theme?: SceneTheme;
  /** Unified v3.0 Creative Direction (e.g. "cinematic-dark", "premium-light", "bold-advertising") */
  direction?: CreativeDirectionName;
  /** Deterministic variation seed */
  variationSeed?: string;
  mood?: VisualMood;
  /** Optional campaign kicker badge above the emblem */
  kicker?: string;
  brandName?: string;
  domain?: string;
  /** Hero brand story statement */
  tagline: string;
  /** Optional phrase inside `tagline` underlined live via `@remotion/paths` */
  underlinePhrase?: string;
  /** Optional supporting narrative sentence */
  storyLine?: string;
  /** Up to 3 short editorial brand identity pillars (distinct from Outro CTA!) */
  pillars?: string[];
  logoSize?: number;
  captionClearance?: boolean;
  topClearancePx?: number;
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * KAYAN v3.0 — BrandRevealScene (Brand Story & Logo Reveal)
 * Dedicated premium opener / identity storytelling scene (distinct from `OutroBrandScene`):
 * - Animated geometric SVG frame drawn via `@remotion/paths` (`evolvePath`) around `KayanLogo`.
 * - Pure CSS directional light-sweep shimmer (zero blur).
 * - Campaign kicker badge, monumental `MaskedText` tagline, and editorial identity pillars.
 */
export const BrandRevealScene: React.FC<BrandRevealProps> = ({
  theme,
  direction = "cinematic-dark",
  variationSeed,
  mood,
  kicker = "KAYAN STUDIO · ORIGINAL EDITION",
  brandName = "KAYAN",
  domain = KAYAN_BRAND.domain,
  tagline,
  underlinePhrase,
  storyLine,
  pillars = ["هندسة دقيقة", "هوية سينمائية", "أداء سحابي"],
  logoSize = 270,
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const dirPreset = getCreativeDirection(direction);
  const effectiveTheme: SceneTheme = theme ?? dirPreset.baseTheme;
  const isLight = effectiveTheme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[effectiveTheme];
  const pacing = resolveKineticPacing(fps);
  const variation = resolveCreativeVariation(
    direction,
    variationSeed ?? "brand-reveal"
  );
  const accentHex = variation.accentHex;
  const secondaryHex = variation.secondaryAccentHex;

  // Geometric chamfered SVG frame drawn live around the emblem
  const frameDrawU = interpolate(
    frame,
    [2, Math.max(14, Math.round(durationInFrames * 0.34))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );
  const frameBoxSize = logoSize + 152;
  const c = 36;
  const s = frameBoxSize - 8;
  const chamferPathD = `M ${4 + c} 4 L ${s - c} 4 L ${s} ${4 + c} L ${s} ${s - c} L ${s - c} ${s} L ${4 + c} ${s} L 4 ${s - c} L 4 ${4 + c} Z`;
  const evolvedFrame = evolvePath(frameDrawU, chamferPathD);

  // One-shot directional light sweep across the geometric emblem container
  const sweepStart = Math.max(10, Math.round(durationInFrames * 0.22));
  const sweepEnd = Math.max(sweepStart + 14, Math.round(durationInFrames * 0.56));
  const sweepU = interpolate(frame, [sweepStart, sweepEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASING.cubicInOut,
  });
  const sweepX = interpolate(sweepU, [0, 1], [-130, 130]);
  const sweepOpacity =
    sweepU > 0.02 && sweepU < 0.98 ? Math.sin(Math.PI * sweepU) * 0.72 : 0;

  const kickerBeat = useBeatMotion({
    preset: dirPreset.defaultMotionPreset,
    startFrame: 0,
    direction: "down",
    distance: 14,
  });
  const storyBeat = useBeatMotion({
    preset: "cinematic",
    startFrame: Math.max(10, Math.round(pacing.fastEntrance * 1.3)),
    direction: "up",
    distance: 16,
  });
  const pillarsBeat = useBeatMotion({
    preset: "kinetic-type",
    startFrame: Math.max(14, Math.round(pacing.fastEntrance * 1.8)),
    direction: "up",
    distance: 14,
  });

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={effectiveTheme}
      direction={direction}
      variationSeed={variationSeed}
      mood={mood ?? direction}
      accentHex={accentHex}
      cameraPreset="cinema"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-6 text-center"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : 36,
          paddingBottom: captionClearance ? 160 : 28,
        }}
      >
        {/* Top Campaign Kicker Pill */}
        {kicker && (
          <div style={kickerBeat.style}>
            <div
              dir="ltr"
              className="inline-flex items-center gap-2.5 rounded-full px-5 py-2"
              style={{
                background: isLight
                  ? "rgba(15, 23, 42, 0.05)"
                  : "rgba(255, 255, 255, 0.06)",
                border: `1.5px solid ${accentHex}66`,
              }}
            >
              <AnimatedIcon
                icon={Sparkles}
                tone="brand"
                theme={effectiveTheme}
                size={18}
                capsule={false}
                glow={false}
                pulse={false}
                sheen={false}
                startFrame={2}
              />
              <span
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: dirPreset.typography.letterSpacingEn,
                  color: neutral.inkSecondary,
                }}
              >
                {kicker}
              </span>
            </div>
          </div>
        )}

        {/* Geometric Framed Emblem Reveal + Light Sweep */}
        <ParallaxLayer depth={-0.1} travelY={16}>
          <div
            className="relative flex items-center justify-center overflow-hidden"
            style={{
              width: frameBoxSize,
              height: frameBoxSize,
            }}
          >
            {/* Architectural Chamfered SVG Frame */}
            <svg
              width={frameBoxSize}
              height={frameBoxSize}
              viewBox={`0 0 ${frameBoxSize} ${frameBoxSize}`}
              fill="none"
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="kayan-brand-frame-g" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={accentHex} stopOpacity="0.95" />
                  <stop offset="50%" stopColor={isLight ? "#0F172A" : "#FFFFFF"} stopOpacity="0.45" />
                  <stop offset="100%" stopColor={secondaryHex} stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <path
                d={chamferPathD}
                stroke={neutral.hairline}
                strokeWidth={1.5}
              />
              {frameDrawU > 0.01 && (
                <path
                  d={chamferPathD}
                  stroke="url(#kayan-brand-frame-g)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeDasharray={evolvedFrame.strokeDasharray}
                  strokeDashoffset={evolvedFrame.strokeDashoffset}
                />
              )}
            </svg>

            <KayanLogo size={logoSize} delayFrames={2} />

            {/* Pure CSS Directional Light Sweep */}
            {sweepOpacity > 0.01 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-4"
                style={{
                  width: "34%",
                  opacity: sweepOpacity,
                  background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)`,
                  transform: `translate3d(${sweepX.toFixed(1)}%, 0, 0) skewX(-22deg)`,
                }}
              />
            )}
          </div>
        </ParallaxLayer>

        {/* Brand Wordmark + Tagline + Story */}
        <ParallaxLayer depth={0.16} travelY={16} style={{ width: "100%" }}>
          <div className="flex w-full flex-col items-center gap-3.5">
            <div dir="ltr" className="flex items-center gap-3">
              <span
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 34,
                  fontWeight: 900,
                  letterSpacing: "0.24em",
                  color: neutral.ink,
                }}
              >
                {brandName}
              </span>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "9999px",
                  background: KAYAN_COLORS.orange,
                }}
              />
              <span
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: neutral.inkMuted,
                }}
              >
                {domain}
              </span>
            </div>

            <MaskedText
              as="h1"
              text={tagline}
              underlinePhrase={underlinePhrase}
              underlineColor={accentHex}
              theme={effectiveTheme}
              fontSize={64}
              fontWeight={dirPreset.typography.headlineWeight}
              lineHeight={dirPreset.typography.lineHeightAr}
              delayFrames={Math.max(5, Math.round(pacing.fastEntrance * 0.7))}
              durationFrames={pacing.fastEntrance}
            />

            {storyLine && (
              <p
                className="m-0 max-w-[760px]"
                style={{
                  ...storyBeat.style,
                  fontFamily: KAYAN_FONTS.display,
                  fontSize: 30,
                  fontWeight: 600,
                  lineHeight: 1.4,
                  color: neutral.inkSecondary,
                }}
              >
                {storyLine}
              </p>
            )}
          </div>
        </ParallaxLayer>

        {/* Bottom Editorial Identity Pillars (zero CTA button — distinct from Outro) */}
        {pillars.length > 0 && (
          <div
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
            style={{
              ...pillarsBeat.style,
              borderTop: `1px solid ${neutral.hairline}`,
              width: "100%",
            }}
          >
            {pillars.slice(0, 3).map((p, idx) => (
              <React.Fragment key={idx}>
                <span
                  style={{
                    fontFamily: KAYAN_FONTS.display,
                    fontSize: 24,
                    fontWeight: 800,
                    color: neutral.inkMuted,
                  }}
                >
                  {p}
                </span>
                {idx < Math.min(3, pillars.length) - 1 && (
                  <span
                    aria-hidden="true"
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "9999px",
                      background: idx === 0 ? accentHex : secondaryHex,
                    }}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </SceneShell>
  );
};
