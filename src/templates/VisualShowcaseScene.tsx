import React from "react";
import { Activity, CheckCircle2, Layers, Sparkles } from "lucide-react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLOR_PHILOSOPHY,
  KAYAN_COLORS,
  KAYAN_FONTS,
  KAYAN_SPRINGS,
  resolveKineticPacing,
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
  type DeviceFrameVariant,
} from "../components/cinema";

export interface ShowcaseItem {
  label: string;
  tag: string;
  /** Path inside `public/` loaded via `staticFile(imagePath)`. Optional rich dashboard mockup fallback if omitted. */
  imagePath?: string;
  /** Image fit mode inside the device viewport (default "contain" prevents cropping logos/UI) */
  imageFit?: "contain" | "cover";
  accent?: string;
  /** Optional device shell style (defaults to "browser") */
  deviceVariant?: DeviceFrameVariant;
}

export interface VisualShowcaseProps {
  theme?: SceneTheme;
  mood?: VisualMood;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  items: ShowcaseItem[];
  captionClearance?: boolean;
  /** Optional top clearance in px when top captions are active */
  topClearancePx?: number;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

const RichFallbackDashboard: React.FC<{
  label: string;
  tag: string;
  accent: string;
  isLight: boolean;
}> = ({ label, tag, accent, isLight }) => {
  const ink = isLight ? COLOR_PHILOSOPHY.neutral.light.ink : "#F8FAFC";
  const muted = isLight ? COLOR_PHILOSOPHY.neutral.light.inkMuted : "#94A3B8";
  const cardBg = isLight ? "rgba(15, 23, 42, 0.04)" : "rgba(255, 255, 255, 0.045)";
  const hairline = isLight ? "rgba(15, 23, 42, 0.09)" : "rgba(255, 255, 255, 0.09)";

  return (
    <div
      dir="rtl"
      className="flex h-full w-full flex-col justify-between p-5"
      style={{ background: isLight ? "#F8FAFC" : "#0B0F19" }}
    >
      {/* Top KPI Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
            style={{
              background: `${accent}22`,
              border: `1.5px solid ${accent}66`,
            }}
          >
            <Activity size={22} color={accent} />
          </span>
          <div className="flex flex-col text-right">
            <span
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 24,
                fontWeight: 900,
                color: ink,
              }}
            >
              {label}
            </span>
            <span
              dir="ltr"
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                color: muted,
                textAlign: "right",
              }}
            >
              {tag} · ACTIVE
            </span>
          </div>
        </div>
        <span
          dir="ltr"
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1"
          style={{
            background: "rgba(34, 197, 94, 0.14)",
            border: "1px solid rgba(34, 197, 94, 0.48)",
            color: isLight ? "#15803D" : "#86EFAC",
            fontFamily: KAYAN_FONTS.mono,
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          <CheckCircle2 size={15} />
          <span>99.9%</span>
        </span>
      </div>

      {/* 3 Mini Metric Tiles */}
      <div className="my-3 grid grid-cols-3 gap-3">
        {[
          { k: "LATENCY", v: "18ms", pct: 86 },
          { k: "UPTIME", v: "99.9%", pct: 98 },
          { k: "SCORE", v: "A+", pct: 92 },
        ].map((m, idx) => (
          <div
            key={idx}
            dir="ltr"
            className="flex flex-col gap-1.5 rounded-2xl p-3.5"
            style={{ background: cardBg, border: `1px solid ${hairline}` }}
          >
            <span
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 13,
                fontWeight: 700,
                color: muted,
              }}
            >
              {m.k}
            </span>
            <span
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 26,
                fontWeight: 900,
                color: idx === 0 ? accent : ink,
              }}
            >
              {m.v}
            </span>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ background: hairline }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${m.pct}%`,
                  background: idx === 0 ? accent : KAYAN_COLORS.success,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Status Strip */}
      <div
        className="flex items-center justify-between rounded-xl px-4 py-2.5"
        style={{ background: cardBg, border: `1px solid ${hairline}` }}
      >
        <div className="flex items-center gap-2">
          <Layers size={18} color={accent} />
          <span
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 20,
              fontWeight: 700,
              color: ink,
            }}
          >
            بنية جاهزة للإنتاج السحابي
          </span>
        </div>
        <span
          dir="ltr"
          style={{
            fontFamily: KAYAN_FONTS.mono,
            fontSize: 15,
            fontWeight: 800,
            color: accent,
          }}
        >
          v2.1 READY
        </span>
      </div>
    </div>
  );
};

/**
 * Template #3 (v2.1 Visual Excellence): VisualShowcaseScene
 * Upgraded from legacy v1.0 to full Cinema v2.1:
 * - "ad-impact" / "premium-light" studio mood + MaskedText headline.
 * - Real DeviceFrame presentation with 3D perspective & sequential focal spotlight.
 * - High-craft dashboard UI fallback when `imagePath` is omitted (zero flat gray wireframes).
 */
export const VisualShowcaseScene: React.FC<VisualShowcaseProps> = ({
  theme = "dark",
  mood,
  stepBadge,
  stepLabel,
  title,
  subtext,
  items,
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isLight = theme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const pacing = resolveKineticPacing(fps);

  const cards = items.slice(0, 3);
  const headSp = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const spotStart = Math.round(durationInFrames * 0.34);
  const spotSpan = Math.max(
    pacing.fastEntrance,
    Math.round((durationInFrames - spotStart - 6) / Math.max(1, cards.length))
  );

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
      cameraPreset="subtle"
      showSafeZones={showSafeZones}
      safeZonePlatform={safeZonePlatform}
      captionPosition={effectiveCaptionPos}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 16,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={{
            opacity: Math.min(1, frame / Math.max(4, pacing.fastEntrance)),
            transform: `translate3d(0, ${((1 - headSp) * -16).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill
            stepBadge={stepBadge}
            stepLabel={stepLabel}
            theme={theme}
          />
          <MaskedText
            as="h2"
            text={title}
            theme={theme}
            fontSize={68}
            fontWeight={900}
            lineHeight={1.2}
            delayFrames={2}
            durationFrames={pacing.fastEntrance}
          />
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 33,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Showcase DeviceFrames Arena */}
        <div className="mt-3 flex w-full flex-1 flex-col items-center justify-center gap-5">
          {cards.map((item, i) => {
            const enterF = Math.max(2, Math.round(pacing.fastEntrance * (0.4 + i * 0.7)));
            const s0 = spotStart + i * spotSpan;
            const s1 = s0 + spotSpan;
            const isSpot =
              cards.length > 1 &&
              frame >= s0 &&
              (i === cards.length - 1 || frame < s1);
            const anySpot = cards.length > 1 && frame >= spotStart;

            const spotScale = isSpot ? 1.025 : anySpot ? 0.96 : 1.0;
            const spotOpacity = isSpot ? 1 : anySpot ? 0.68 : 1;
            const accent =
              item.accent ||
              (i === 0
                ? KAYAN_COLORS.purple
                : i === 1
                  ? KAYAN_COLORS.orange
                  : KAYAN_COLORS.info);

            const frameH =
              cards.length === 1 ? 560 : cards.length === 2 ? 350 : 250;

            return (
              <ParallaxLayer
                key={i}
                depth={i === 0 ? 0.16 : 0.28}
                travelY={16}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  opacity: spotOpacity,
                  transform: `scale(${spotScale.toFixed(4)})`,
                }}
              >
                <DeviceFrame
                  variant={item.deviceVariant ?? "browser"}
                  theme={theme}
                  url={item.label}
                  badge={item.tag}
                  width={828}
                  height={frameH}
                  perspective3D
                  rotateXDeg={2.2}
                  rotateYDeg={i % 2 === 0 ? -2.8 : 2.8}
                  enterDelayFrames={enterF}
                  enterDurationFrames={pacing.fastEntrance}
                >
                  {item.imagePath ? (
                    <div
                      className="relative flex h-full w-full items-center justify-center"
                      style={{
                        background: isLight ? "#FFFFFF" : "#0A0B10",
                        padding: item.imageFit === "cover" ? 0 : "20px 28px 44px",
                      }}
                    >
                      <Img
                        src={staticFile(item.imagePath)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: item.imageFit ?? "contain",
                          objectPosition: "center",
                          display: "block",
                        }}
                      />
                      <div
                        className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1"
                        style={{
                          background: "rgba(10, 11, 16, 0.82)",
                          border: `1px solid ${accent}88`,
                        }}
                      >
                        <AnimatedIcon
                          icon={Sparkles}
                          tone="brand"
                          theme="dark"
                          size={16}
                          capsule={false}
                          glow={false}
                          pulse={false}
                          sheen={false}
                          startFrame={enterF}
                        />
                        <span
                          dir="ltr"
                          style={{
                            fontFamily: KAYAN_FONTS.mono,
                            fontSize: 16,
                            fontWeight: 800,
                            color: "#FFFFFF",
                          }}
                        >
                          {item.tag}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <RichFallbackDashboard
                      label={item.label}
                      tag={item.tag}
                      accent={accent}
                      isLight={isLight}
                    />
                  )}
                </DeviceFrame>
              </ParallaxLayer>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
