import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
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
  type CreativeDirectionName,
  type SafeCaptionPlacement,
  type SafeZonePlatform,
  type VisualMood,
} from "../brand/tokens";
import { getCreativeDirection, resolveCreativeVariation } from "../brand/presets";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";
import {
  AnimatedIcon,
  MaskedText,
  StudioSurface,
} from "../components/cinema";

export interface ArchNode {
  title: string;
  tag: string;
  /** Optional short Arabic/English descriptor line under node title */
  subtitle?: string;
  accent?: string;
  /** Optional Lucide icon displayed inside the architecture node */
  icon?: LucideIcon;
  /** Optional tone for the node AnimatedIcon */
  tone?: CinemaTone;
  /** Optional per-node latency or live telemetry readout (e.g. "12ms", "99.98%") */
  latency?: string;
  /** Optional architectural layer grouping badge (e.g. "EDGE", "CORE", "DATA") */
  layer?: string;
  /** Optional live status dot ("active" | "healthy" | "warning") */
  status?: "active" | "healthy" | "warning";
}

export interface ArchitectureFlowProps {
  theme?: SceneTheme;
  /** Unified v3.0 Creative Direction */
  direction?: CreativeDirectionName;
  /** Deterministic variation seed */
  variationSeed?: string;
  mood?: VisualMood;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  nodes: ArchNode[];
  statusLabel?: string;
  /** Animate data-flow pulse packets traveling along `@remotion/paths` connectors (default true) */
  showDataFlow?: boolean;
  captionClearance?: boolean;
  topClearancePx?: number;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

const DEFAULT_ARCH_ICONS: LucideIcon[] = [
  ShieldCheck,
  Database,
  Layers,
  Cpu,
];

const DEFAULT_ARCH_TONES: CinemaTone[] = [
  "brand",
  "neutral",
  "brand",
  "success",
];

/**
 * Template #5 (v2.1 Visual Excellence): ArchitectureFlowScene
 * Eliminates barren empty vertical boxes by tightly framing its nodes inside a
 * centered StudioSurface stage, adding numbered step markers (01..04), optional
 * subtitles, and progressive `@remotion/paths` arrows + flowing data packets.
 */
export const ArchitectureFlowScene: React.FC<ArchitectureFlowProps> = ({
  theme,
  direction,
  variationSeed,
  mood,
  stepBadge,
  stepLabel,
  title,
  subtext,
  nodes,
  statusLabel = "LIVE PIPELINE · 99.9% UPTIME",
  showDataFlow = true,
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dirPreset = direction ? getCreativeDirection(direction) : null;
  const effectiveTheme: SceneTheme = theme ?? dirPreset?.baseTheme ?? "dark";
  const isLight = effectiveTheme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[effectiveTheme];
  const pacing = resolveKineticPacing(fps);
  const variation = direction
    ? resolveCreativeVariation(direction, variationSeed ?? "arch")
    : null;

  const list = nodes.slice(0, 4);
  const headSp = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  // Deliberate staggered timing that completes cleanly by ~68% for a full reading hold
  const stageStart = Math.round(durationInFrames * 0.08);
  const stageSpan = Math.max(
    pacing.fastEntrance,
    Math.round((durationInFrames * 0.56) / Math.max(1, list.length))
  );

  const statusStart = Math.round(durationInFrames * 0.66);
  const statusSp = spring({
    frame: Math.max(0, frame - statusStart),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ??
    (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  const resolvedMood: VisualMood =
    mood ?? direction ?? (isLight ? "premium-light" : "tech-env");

  const connectorHeight = list.length <= 3 ? 58 : 42;

  return (
    <SceneShell
      theme={effectiveTheme}
      direction={direction}
      variationSeed={variationSeed}
      mood={resolvedMood}
      accentHex={variation?.accentHex ?? COLOR_PHILOSOPHY.accent.brand}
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
            theme={effectiveTheme}
          />
          <MaskedText
            as="h2"
            text={title}
            theme={effectiveTheme}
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
                fontSize: 32,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Tightly-Proportioned Architecture Stage (ZERO barren vertical void!) */}
        <div className="flex w-full flex-1 flex-col items-center justify-center">
          <StudioSurface
            theme={effectiveTheme}
            accent="none"
            animateEntrance
            delayFrames={Math.max(2, Math.round(pacing.fastEntrance * 0.35))}
            durationFrames={pacing.fastEntrance}
            padding="26px 24px"
            sheen
            style={{ width: "100%" }}
          >
            <div className="flex w-full flex-col items-center justify-center">
              {list.map((node, i) => {
                const nStart = stageStart + i * stageSpan;
                const nSp = spring({
                  frame: Math.max(0, frame - nStart),
                  fps,
                  config: KAYAN_SPRINGS.cinemaTight,
                  durationInFrames: pacing.fastEntrance,
                });
                const nOp = interpolate(
                  frame,
                  [
                    nStart,
                    nStart +
                      Math.max(4, Math.round(pacing.fastEntrance * 0.6)),
                  ],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );

                const accent =
                  node.accent ||
                  [
                    KAYAN_COLORS.purple,
                    KAYAN_COLORS.info,
                    KAYAN_COLORS.orange,
                    KAYAN_COLORS.success,
                  ][i % 4];
                const NodeIcon =
                  node.icon ??
                  DEFAULT_ARCH_ICONS[i % DEFAULT_ARCH_ICONS.length];
                const nodeTone =
                  node.tone ??
                  DEFAULT_ARCH_TONES[i % DEFAULT_ARCH_TONES.length];

                const hasNext = i < list.length - 1;
                const pipeStart =
                  nStart + Math.max(3, Math.round(stageSpan * 0.34));
                const pipeDur = Math.max(5, Math.round(stageSpan * 0.56));
                const pipeProgress = interpolate(
                  frame,
                  [pipeStart, pipeStart + pipeDur],
                  [0, 1],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: MOTION_EASING.expoOut,
                  }
                );

                const lineD = `M 24 4 L 24 ${connectorHeight - 12}`;
                const arrowD = `M 15 ${connectorHeight - 20} L 24 ${connectorHeight - 9} L 33 ${connectorHeight - 20}`;
                const lineEvolved = evolvePath(pipeProgress, lineD);
                const arrowProgress = interpolate(
                  pipeProgress,
                  [0.65, 1],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
                const arrowEvolved = evolvePath(arrowProgress, arrowD);

                const pktPhase = (((t * 0.9 - i * 0.28) % 1) + 1) % 1;
                const pktY = 6 + (connectorHeight - 20) * pktPhase;
                const pktOpacity =
                  showDataFlow && pipeProgress > 0.9
                    ? Math.min(1, pktPhase / 0.18) *
                      Math.min(1, (1 - pktPhase) / 0.18)
                    : 0;
                const pkt2Phase = (pktPhase + 0.5) % 1;
                const pkt2Y = 6 + (connectorHeight - 20) * pkt2Phase;
                const pkt2Opacity =
                  showDataFlow && pipeProgress > 0.9
                    ? Math.min(1, pkt2Phase / 0.18) *
                      Math.min(1, (1 - pkt2Phase) / 0.18) *
                      0.7
                    : 0;
                const statusDotColor =
                  node.status === "warning"
                    ? KAYAN_COLORS.warning
                    : node.status === "healthy"
                      ? KAYAN_COLORS.success
                      : accent;

                return (
                  <React.Fragment key={i}>
                    <div
                      dir="rtl"
                      className="flex w-full items-center justify-between gap-3 rounded-[22px] px-5 py-4"
                      style={{
                        opacity: nOp,
                        transform: `translate3d(0, ${((1 - nSp) * 18).toFixed(1)}px, 0)`,
                        background: isLight
                          ? "#FFFFFF"
                          : COLOR_PHILOSOPHY.neutral.dark.surfaceElevated,
                        border: `1.5px solid ${accent}66`,
                        boxShadow: isLight
                          ? "0 8px 24px rgba(15, 23, 42, 0.06)"
                          : "0 12px 28px rgba(0, 0, 0, 0.38)",
                      }}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          dir="ltr"
                          style={{
                            fontFamily: KAYAN_FONTS.mono,
                            fontSize: 18,
                            fontWeight: 800,
                            color: neutral.inkMuted,
                            minWidth: 26,
                          }}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <AnimatedIcon
                          icon={NodeIcon}
                          tone={nodeTone}
                          theme={effectiveTheme}
                          size={26}
                          capsule
                          glow={false}
                          pulse={false}
                          sheen={false}
                          startFrame={nStart}
                          durationFrames={pacing.fastEntrance}
                        />
                        <div className="flex flex-col text-right">
                          <div className="flex items-center gap-2">
                            <span
                              style={{
                                fontFamily: KAYAN_FONTS.display,
                                fontSize: 30,
                                fontWeight: 900,
                                lineHeight: 1.24,
                                color: neutral.ink,
                              }}
                            >
                              {node.title}
                            </span>
                            {node.layer && (
                              <span
                                dir="ltr"
                                className="rounded px-2 py-0.5"
                                style={{
                                  background: isLight
                                    ? "rgba(15,23,42,0.06)"
                                    : "rgba(255,255,255,0.07)",
                                  fontFamily: KAYAN_FONTS.mono,
                                  fontSize: 12,
                                  fontWeight: 800,
                                  color: neutral.inkMuted,
                                }}
                              >
                                {node.layer}
                              </span>
                            )}
                          </div>
                          {node.subtitle && (
                            <span
                              style={{
                                fontFamily: KAYAN_FONTS.display,
                                fontSize: 21,
                                fontWeight: 600,
                                color: neutral.inkMuted,
                              }}
                            >
                              {node.subtitle}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {node.latency && (
                          <span
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1"
                            style={{
                              background: isLight
                                ? "rgba(15,23,42,0.05)"
                                : "rgba(255,255,255,0.06)",
                              border: `1px solid ${neutral.hairline}`,
                              fontFamily: KAYAN_FONTS.mono,
                              fontSize: 15,
                              fontWeight: 800,
                              color: neutral.inkSecondary,
                            }}
                          >
                            <span
                              style={{
                                width: 7,
                                height: 7,
                                borderRadius: "9999px",
                                background: statusDotColor,
                              }}
                            />
                            {node.latency}
                          </span>
                        )}
                        <span
                          dir="ltr"
                          className="shrink-0 rounded-full px-3.5 py-1.5"
                          style={{
                            background: `${accent}1A`,
                            border: `1.5px solid ${accent}88`,
                            color: isLight ? accent : "#F8FAFC",
                            fontFamily: KAYAN_FONTS.mono,
                            fontSize: 17,
                            fontWeight: 800,
                          }}
                        >
                          {node.tag}
                        </span>
                      </div>
                    </div>

                    {hasNext && (
                      <div
                        dir="ltr"
                        style={{
                          height: connectorHeight,
                          width: 48,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg
                          width={48}
                          height={connectorHeight}
                          viewBox={`0 0 48 ${connectorHeight}`}
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d={lineD}
                            stroke={neutral.divider}
                            strokeWidth={2.5}
                            strokeDasharray="5 5"
                            strokeLinecap="round"
                          />
                          {pipeProgress > 0.01 && (
                            <path
                              d={lineD}
                              stroke={accent}
                              strokeWidth={3.5}
                              strokeLinecap="round"
                              strokeDasharray={lineEvolved.strokeDasharray}
                              strokeDashoffset={lineEvolved.strokeDashoffset}
                            />
                          )}
                          {arrowProgress > 0.01 && (
                            <path
                              d={arrowD}
                              stroke={accent}
                              strokeWidth={3.5}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeDasharray={arrowEvolved.strokeDasharray}
                              strokeDashoffset={arrowEvolved.strokeDashoffset}
                            />
                          )}
                          {pktOpacity > 0.02 && (
                            <>
                              <circle
                                cx={24}
                                cy={pktY}
                                r={9}
                                fill={accent}
                                opacity={pktOpacity * 0.28}
                              />
                              <circle
                                cx={24}
                                cy={pktY}
                                r={5}
                                fill="#FFFFFF"
                                stroke={accent}
                                strokeWidth={2.5}
                                opacity={pktOpacity}
                              />
                            </>
                          )}
                          {pkt2Opacity > 0.02 && (
                            <circle
                              cx={24}
                              cy={pkt2Y}
                              r={3.5}
                              fill={accent}
                              opacity={pkt2Opacity}
                            />
                          )}
                        </svg>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </StudioSurface>
        </div>

        {/* Bottom Live Status Pill */}
        <div
          dir="ltr"
          className="inline-flex items-center gap-3 rounded-full px-6 py-2.5"
          style={{
            opacity: interpolate(frame, [statusStart, statusStart + 7], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `scale(${(0.9 + 0.1 * statusSp).toFixed(4)})`,
            background: isLight
              ? COLOR_PHILOSOPHY.neutral.light.surfaceElevated
              : COLOR_PHILOSOPHY.neutral.dark.surfaceElevated,
            border: `1.5px solid ${KAYAN_COLORS.success}77`,
            color: neutral.ink,
            fontFamily: KAYAN_FONTS.mono,
            fontSize: 21,
            fontWeight: 800,
          }}
        >
          <AnimatedIcon
            icon={CheckCircle2}
            tone="success"
            theme={effectiveTheme}
            size={20}
            capsule={false}
            glow={false}
            pulse={false}
            sheen={false}
            startFrame={statusStart}
          />
          <span>{statusLabel}</span>
        </div>
      </div>
    </SceneShell>
  );
};
