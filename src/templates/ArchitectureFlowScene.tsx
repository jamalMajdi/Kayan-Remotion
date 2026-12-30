import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KAYAN_COLORS, KAYAN_FONTS, KAYAN_SPRINGS } from "../brand/tokens";
import {
  SceneShell,
  StepBadgePill,
  type SceneTheme,
} from "../components/SceneShell";

export interface ArchNode {
  title: string;
  tag: string;
  accent?: string;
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
}

/**
 * Template #5: ArchitectureFlowScene
 * Live vertical SVG architecture diagram where nodes & connecting pipes reveal
 * stage-by-stage progressively while glowing data packets pulse through the flow.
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
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isLight = theme === "light";

  const list = nodes.slice(0, 4);
  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });

  const stageStart = Math.round(durationInFrames * 0.1);
  const stageSpan = Math.max(
    14,
    Math.round((durationInFrames * 0.68) / Math.max(1, list.length))
  );

  // Vertical layout coordinates inside 860 x 780 SVG
  const svgW = 860;
  const svgH = 760;
  const nodeW = 680;
  const nodeH = 122;
  const nodeX = (svgW - nodeW) / 2;
  const gapY =
    list.length > 1
      ? Math.floor((svgH - 40 - list.length * nodeH) / (list.length - 1))
      : 0;

  const statusStart = Math.round(durationInFrames * 0.78);
  const statusSp = spring({
    frame: Math.max(0, frame - statusStart),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.info}>
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{
          paddingTop: topClearancePx > 0 ? topClearancePx : undefined,
          paddingBottom: captionClearance ? 170 : 18,
        }}
      >
        {/* Header */}
        <div
          className="flex w-full flex-col items-center gap-2.5 text-center"
          style={{
            opacity: Math.min(1, frame / 10),
            transform: `translate3d(0, ${((1 - headSp) * -28).toFixed(1)}px, 0)`,
          }}
        >
          <StepBadgePill
            stepBadge={stepBadge}
            stepLabel={stepLabel}
            theme={theme}
          />
          <h2
            className="m-0"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.18,
              color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            }}
          >
            {title}
          </h2>
          {subtext && (
            <p
              className="m-0"
              style={{
                fontFamily: KAYAN_FONTS.display,
                fontSize: 36,
                fontWeight: 600,
                color: isLight ? KAYAN_COLORS.lightMuted : KAYAN_COLORS.muted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Live SVG Architecture Diagram */}
        <div
          dir="ltr"
          className="mt-4 flex w-full flex-1 items-center justify-center rounded-[32px] p-4"
          style={{
            background: isLight ? "#FFFFFF" : "rgba(15, 20, 25, 0.86)",
            border: isLight
              ? "2px solid rgba(15, 23, 42, 0.12)"
              : "1.5px solid rgba(56, 189, 248, 0.34)",
            boxShadow: isLight
              ? "0 20px 56px rgba(15, 23, 42, 0.10)"
              : "0 26px 70px rgba(0, 0, 0, 0.72)",
          }}
        >
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-full w-full"
            preserveAspectRatio="xMidYMid meet"
            style={{ direction: "ltr" }}
          >
            <defs>
              <linearGradient id="ka-pipe-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={KAYAN_COLORS.purple} />
                <stop offset="50%" stopColor={KAYAN_COLORS.info} />
                <stop offset="100%" stopColor={KAYAN_COLORS.orange} />
              </linearGradient>
            </defs>

            {/* Connecting Pipes + Pulsing Data Packets */}
            {list.slice(0, -1).map((_, i) => {
              const y1 = 20 + i * (nodeH + gapY) + nodeH;
              const y2 = 20 + (i + 1) * (nodeH + gapY);
              const pipeLen = Math.max(10, y2 - y1);
              const pipeStart = stageStart + i * stageSpan + 6;
              const drawU = interpolate(
                frame,
                [pipeStart, pipeStart + Math.max(8, Math.round(stageSpan * 0.7))],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const pktPhase = ((t * 1.15 - i * 0.25) % 1 + 1) % 1;
              const pktY = y1 + pipeLen * pktPhase;
              const pktVis =
                drawU > 0.85
                  ? Math.min(1, pktPhase / 0.15) *
                    Math.min(1, (1 - pktPhase) / 0.15)
                  : 0;

              return (
                <g key={`pipe-${i}`}>
                  <line
                    x1={svgW / 2}
                    y1={y1}
                    x2={svgW / 2}
                    y2={y2}
                    stroke={
                      isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.12)"
                    }
                    strokeWidth="6"
                    strokeDasharray="10 8"
                  />
                  <line
                    x1={svgW / 2}
                    y1={y1}
                    x2={svgW / 2}
                    y2={y1 + pipeLen * drawU}
                    stroke="url(#ka-pipe-grad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {pktVis > 0.02 && (
                    <circle
                      cx={svgW / 2}
                      cy={pktY}
                      r="11"
                      fill="#FFFFFF"
                      stroke={KAYAN_COLORS.orangeHi}
                      strokeWidth="4"
                      opacity={pktVis}
                    />
                  )}
                </g>
              );
            })}

            {/* Progressive Architecture Nodes */}
            {list.map((node, i) => {
              const y = 20 + i * (nodeH + gapY);
              const nStart = stageStart + i * stageSpan;
              const nSp = spring({
                frame: Math.max(0, frame - nStart),
                fps,
                config: KAYAN_SPRINGS.snappy,
              });
              const nOp = interpolate(frame, [nStart, nStart + 9], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const accent =
                node.accent ||
                [
                  KAYAN_COLORS.purple,
                  KAYAN_COLORS.info,
                  KAYAN_COLORS.orange,
                  KAYAN_COLORS.success,
                ][i % 4];

              return (
                <g
                  key={`node-${i}`}
                  opacity={nOp}
                  transform={`translate(0, ${((1 - nSp) * 28).toFixed(1)})`}
                >
                  <rect
                    x={nodeX}
                    y={y}
                    width={nodeW}
                    height={nodeH}
                    rx="24"
                    fill={isLight ? "#F8FAFC" : "#111722"}
                    stroke={accent}
                    strokeWidth="3"
                  />
                  <circle
                    cx={nodeX + nodeW - 44}
                    cy={y + nodeH / 2}
                    r="16"
                    fill={accent}
                  />
                  <text
                    x={nodeX + nodeW - 84}
                    y={y + nodeH / 2 + 12}
                    textAnchor="end"
                    fill={isLight ? KAYAN_COLORS.lightInk : "#FFFFFF"}
                    fontFamily={KAYAN_FONTS.display}
                    fontSize="36"
                    fontWeight="900"
                  >
                    {node.title}
                  </text>
                  <rect
                    x={nodeX + 26}
                    y={y + nodeH / 2 - 24}
                    width="176"
                    height="48"
                    rx="24"
                    fill={`${accent}24`}
                    stroke={accent}
                    strokeWidth="1.5"
                  />
                  <text
                    x={nodeX + 114}
                    y={y + nodeH / 2 + 9}
                    textAnchor="middle"
                    fill={isLight ? accent : "#FFFFFF"}
                    fontFamily={KAYAN_FONTS.mono}
                    fontSize="22"
                    fontWeight="800"
                  >
                    {node.tag}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom Live Status Pill */}
        <div
          dir="ltr"
          className="mt-4 inline-flex items-center gap-3.5 rounded-full px-8 py-3"
          style={{
            opacity: interpolate(frame, [statusStart, statusStart + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `scale(${(0.84 + 0.16 * statusSp).toFixed(4)})`,
            background: isLight ? "#FFFFFF" : "rgba(15, 20, 25, 0.92)",
            border: `2px solid ${KAYAN_COLORS.success}88`,
            color: isLight ? KAYAN_COLORS.lightInk : "#FFFFFF",
            fontFamily: KAYAN_FONTS.mono,
            fontSize: 25,
            fontWeight: 800,
          }}
        >
          <span
            className="h-3.5 w-3.5 rounded-full"
            style={{
              background: KAYAN_COLORS.success,
              boxShadow: `0 0 16px ${KAYAN_COLORS.success}`,
            }}
          />
          <span>{statusLabel}</span>
        </div>
      </div>
    </SceneShell>
  );
};
