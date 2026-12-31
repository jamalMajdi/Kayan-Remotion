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
  MaskedText,
  StudioSurface,
} from "../components/cinema";

export interface ArchNode {
  title: string;
  tag: string;
  accent?: string;
  /** Optional Lucide icon displayed inside the architecture node */
  icon?: LucideIcon;
  /** Optional tone for the node AnimatedIcon */
  tone?: CinemaTone;
}

export interface ArchitectureFlowProps {
  theme?: SceneTheme;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  nodes: ArchNode[];
  statusLabel?: string;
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
 * Template #5 (v2.0 Cinema Polish): ArchitectureFlowScene
 * Staggered, intentional top-to-bottom architecture diagram wrapped in StudioSurface:
 * - Connector pipes & directional arrowheads draw progressively via `@remotion/paths` (`evolvePath`).
 * - Each node renders an AnimatedIcon, RTL Arabic title, and un-inverted LTR technical tag.
 * - Never reveals all nodes simultaneously; each node leads into its outgoing arrow cleanly.
 */
export const ArchitectureFlowScene: React.FC<ArchitectureFlowProps> = ({
  theme = "dark",
  stepBadge,
  stepLabel,
  title,
  subtext,
  nodes,
  statusLabel = "LIVE PIPELINE · 99.9% UPTIME",
  captionClearance = false,
  topClearancePx = 0,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isLight = theme === "light";
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const pacing = resolveKineticPacing(fps);

  const list = nodes.slice(0, 4);
  const headSp = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  // Deliberate sequential timing: node[i] enters -> connector[i] evolves -> node[i+1] enters
  const stageStart = Math.round(durationInFrames * 0.1);
  const stageSpan = Math.max(
    pacing.fastEntrance,
    Math.round((durationInFrames * 0.66) / Math.max(1, list.length))
  );

  const statusStart = Math.round(durationInFrames * 0.78);
  const statusSp = spring({
    frame: Math.max(0, frame - statusStart),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ?? (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  const connectorHeight = list.length <= 3 ? 64 : 44;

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
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 18,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2 text-center"
          style={{
            opacity: Math.min(1, frame / Math.max(4, pacing.fastEntrance)),
            transform: `translate3d(0, ${((1 - headSp) * -18).toFixed(1)}px, 0)`,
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
            fontSize={72}
            fontWeight={900}
            lineHeight={1.22}
            delayFrames={2}
            durationFrames={pacing.fastEntrance}
          />
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 34,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Staggered Architecture Diagram inside StudioSurface */}
        <StudioSurface
          theme={theme}
          accent="none"
          animateEntrance
          delayFrames={Math.max(2, Math.round(pacing.fastEntrance * 0.35))}
          durationFrames={pacing.fastEntrance}
          padding="28px 28px"
          sheen={false}
          style={{
            width: "100%",
            flex: 1,
            marginTop: 16,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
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
                [nStart, nStart + Math.max(4, Math.round(pacing.fastEntrance * 0.65))],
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
                node.icon ?? DEFAULT_ARCH_ICONS[i % DEFAULT_ARCH_ICONS.length];
              const nodeTone =
                node.tone ?? DEFAULT_ARCH_TONES[i % DEFAULT_ARCH_TONES.length];

              // Connector evolves progressively via @remotion/paths AFTER node enters
              const hasNext = i < list.length - 1;
              const pipeStart = nStart + Math.max(4, Math.round(stageSpan * 0.36));
              const pipeDur = Math.max(6, Math.round(stageSpan * 0.56));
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
                [0.68, 1],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const arrowEvolved = evolvePath(arrowProgress, arrowD);

              // Subtle flowing data packet along completed connector
              const pktPhase = (((t * 0.9 - i * 0.28) % 1) + 1) % 1;
              const pktY = 6 + (connectorHeight - 20) * pktPhase;
              const pktOpacity =
                pipeProgress > 0.9
                  ? Math.min(1, pktPhase / 0.18) *
                    Math.min(1, (1 - pktPhase) / 0.18)
                  : 0;

              return (
                <React.Fragment key={i}>
                  {/* Node Card (RTL Arabic label + LTR technical tag preserved accurately) */}
                  <div
                    dir="rtl"
                    className="flex w-full items-center justify-between gap-4 rounded-[22px] px-6 py-4"
                    style={{
                      opacity: nOp,
                      transform: `translate3d(0, ${((1 - nSp) * 20).toFixed(1)}px, 0)`,
                      background: isLight
                        ? "#FFFFFF"
                        : COLOR_PHILOSOPHY.neutral.dark.surfaceElevated,
                      border: `1.5px solid ${accent}66`,
                      boxShadow: isLight
                        ? "0 8px 24px rgba(15, 23, 42, 0.06)"
                        : "0 12px 30px rgba(0, 0, 0, 0.40)",
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <AnimatedIcon
                        icon={NodeIcon}
                        tone={nodeTone}
                        theme={theme}
                        size={28}
                        capsule
                        glow={false}
                        pulse={false}
                        sheen={false}
                        startFrame={nStart}
                        durationFrames={pacing.fastEntrance}
                      />
                      <span
                        style={{
                          fontFamily: KAYAN_FONTS.display,
                          fontSize: 34,
                          fontWeight: 900,
                          color: neutral.ink,
                        }}
                      >
                        {node.title}
                      </span>
                    </div>

                    <span
                      dir="ltr"
                      className="shrink-0 rounded-full px-4 py-1.5"
                      style={{
                        background: `${accent}1A`,
                        border: `1.5px solid ${accent}88`,
                        color: isLight ? accent : "#F8FAFC",
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 20,
                        fontWeight: 800,
                      }}
                    >
                      {node.tag}
                    </span>
                  </div>

                  {/* Progressive SVG Connector Pipe + Arrowhead via @remotion/paths */}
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
                        {/* Ghost guide track */}
                        <path
                          d={lineD}
                          stroke={neutral.divider}
                          strokeWidth={3}
                          strokeDasharray="6 6"
                          strokeLinecap="round"
                        />
                        {/* Evolved main connector */}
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
                        {/* Evolved directional arrowhead */}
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
                        {/* Calm pulsing data packet */}
                        {pktOpacity > 0.02 && (
                          <circle
                            cx={24}
                            cy={pktY}
                            r={5.5}
                            fill="#FFFFFF"
                            stroke={accent}
                            strokeWidth={2.5}
                            opacity={pktOpacity}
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

        {/* Bottom Live Status Pill */}
        <div
          dir="ltr"
          className="mt-4 inline-flex items-center gap-3 rounded-full px-7 py-2.5"
          style={{
            opacity: interpolate(frame, [statusStart, statusStart + 8], [0, 1], {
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
            fontSize: 23,
            fontWeight: 800,
          }}
        >
          <AnimatedIcon
            icon={CheckCircle2}
            tone="success"
            theme={theme}
            size={22}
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
