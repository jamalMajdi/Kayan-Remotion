import React from "react";
import { Bookmark, type LucideIcon } from "lucide-react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KayanLogo } from "../brand/KayanLogo";
import {
  COLOR_PHILOSOPHY,
  KAYAN_BRAND,
  KAYAN_COLORS,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
  MOTION_EASING,
  resolveKineticPacing,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
} from "../brand/tokens";
import { SceneShell, type SceneTheme } from "../components/SceneShell";
import {
  AnimatedIcon,
  MaskedText,
  StudioSurface,
} from "../components/cinema";

export interface OutroBrandProps {
  theme?: SceneTheme;
  domain?: string;
  tagline?: string;
  ctaText?: string;
  subtext?: string;
  handle?: string;
  captionClearance?: boolean;
  topClearancePx?: number;
  logoSize?: number;
  /** Optional Lucide icon for save/follow CTA action (default Bookmark) */
  ctaIcon?: LucideIcon;
  /** Optional phrase inside `tagline` to underline cleanly via @remotion/paths */
  underlinePhrase?: string;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

/**
 * Template #7 (v2.0 Cinema Polish): OutroBrandScene
 * Clean, distinguished brand outro with MaskedText final message,
 * StudioSurface CTA pill with AnimatedIcon, restrained edge glow,
 * and a calm settling hold through the final tail.
 */
export const OutroBrandScene: React.FC<OutroBrandProps> = ({
  theme = "dark",
  domain = KAYAN_BRAND.domain,
  tagline = "نبني المستقبل بالكود",
  ctaText = "تابعوا استوديو كيان",
  subtext = "فريق برمجي عربي — هندسة ومحتوى تقني",
  handle = KAYAN_BRAND.handle,
  captionClearance = false,
  topClearancePx = 0,
  logoSize = 360,
  ctaIcon = Bookmark,
  underlinePhrase,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLight = theme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const pacing = resolveKineticPacing(fps);

  const fDomain = Math.max(3, Math.round(pacing.fastEntrance * 0.55));
  const fRule = fDomain + Math.max(3, Math.round(pacing.fastEntrance * 0.45));
  const fTag = fRule + Math.max(3, Math.round(pacing.fastEntrance * 0.4));
  const fSub = fTag + Math.max(4, Math.round(pacing.fastEntrance * 0.6));
  const fCta = fSub + Math.max(4, Math.round(pacing.fastEntrance * 0.5));

  const wordSp = spring({
    frame: Math.max(0, frame - fDomain),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });
  const ruleU = interpolate(
    frame,
    [fRule, fRule + Math.max(5, pacing.fastEntrance)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASING.expoOut,
    }
  );

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ?? (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  return (
    <SceneShell
      theme={theme}
      accentHex={COLOR_PHILOSOPHY.accent.brand}
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex flex-col items-center justify-center gap-6 text-center"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 140 : 0,
        }}
      >
        <KayanLogo size={logoSize} delayFrames={1} />

        {/* KAYAN.DEV Domain */}
        <div
          dir="ltr"
          className="flex items-center justify-center gap-3.5"
          style={{
            opacity: interpolate(frame, [fDomain, fDomain + 7], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - wordSp) * 18).toFixed(1)}px, 0)`,
          }}
        >
          <span
            className="h-3.5 w-3.5 rounded-full"
            style={{
              background: KAYAN_COLORS.orange,
              boxShadow: `0 0 18px ${KAYAN_COLORS.orangeHi}`,
            }}
          />
          <span
            style={{
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 54,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: neutral.ink,
              textShadow: isLight
                ? "none"
                : "0 0 28px rgba(108,58,237,0.45), 0 8px 24px rgba(0,0,0,0.75)",
            }}
          >
            {domain}
          </span>
        </div>

        {/* Calm Gradient Edge Rule */}
        <div
          className="h-[2.5px] rounded-full"
          style={{
            width: 380,
            background: `linear-gradient(90deg, transparent, ${KAYAN_COLORS.purple} 28%, ${KAYAN_COLORS.orange} 72%, transparent)`,
            opacity: ruleU,
            transform: `scaleX(${ruleU.toFixed(4)})`,
          }}
        />

        {/* MaskedText Final Message */}
        <MaskedText
          as="h2"
          text={tagline}
          theme={theme}
          fontSize={74}
          fontWeight={900}
          lineHeight={1.26}
          delayFrames={fTag}
          durationFrames={pacing.fastEntrance}
          underlinePhrase={underlinePhrase}
          underlineColor={COLOR_PHILOSOPHY.accent.cta}
        />

        {subtext && (
          <p
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 36,
              fontWeight: 700,
              color: neutral.inkSecondary,
              opacity: interpolate(frame, [fSub, fSub + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            {subtext}
          </p>
        )}

        {/* Restrained StudioSurface CTA Pill + AnimatedIcon (settles calmly before video end) */}
        <StudioSurface
          theme={theme}
          accent="brand"
          animateEntrance
          delayFrames={fCta}
          durationFrames={pacing.fastEntrance}
          radius={9999}
          padding="14px 36px"
          elevation="md"
          sheen
          style={{ marginTop: 6 }}
        >
          <div className="flex items-center justify-center gap-4">
            <AnimatedIcon
              icon={ctaIcon}
              tone="brand"
              theme={theme}
              size={28}
              capsule={false}
              glow={false}
              pulse={false}
              sheen={false}
              startFrame={fCta}
              durationFrames={pacing.fastEntrance}
            />
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 40,
                fontWeight: 900,
                color: neutral.ink,
              }}
            >
              {ctaText}
            </span>
            <span
              className="h-8 w-[2px] rounded-full"
              style={{
                background: `linear-gradient(180deg, ${KAYAN_COLORS.purple}, ${KAYAN_COLORS.orange})`,
              }}
            />
            <span
              dir="ltr"
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 36,
                fontWeight: 800,
                color: isLight ? KAYAN_COLORS.orange : KAYAN_COLORS.orangeHi,
              }}
            >
              {handle}
            </span>
          </div>
        </StudioSurface>
      </div>
    </SceneShell>
  );
};
