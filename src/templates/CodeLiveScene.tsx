import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Terminal,
  XCircle,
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
  type StudioSurfaceAccent,
} from "../components/cinema";

export type CodeLiveStatus = "success" | "warning" | "error";

export interface CodeLiveProps {
  theme?: SceneTheme;
  stepBadge?: string;
  stepLabel?: string;
  title: string;
  subtext?: string;
  filename?: string;
  lang?: string;
  lines: string[];
  command?: string;
  outputBadge?: string;
  outputText?: string;
  /** Terminal outcome tone ("success" | "warning" | "error") */
  status?: CodeLiveStatus;
  captionClearance?: boolean;
  /** Optional top clearance in px when top captions are active */
  topClearancePx?: number;
  /** Enable light camera motion (default false to keep code ultra-crisp, opt-in when needed) */
  enableCameraZoom?: boolean;
  /** Optional QA SafeZone overlay (false by default) */
  showSafeZones?: boolean;
  safeZonePlatform?: SafeZonePlatform;
  captionPosition?: SafeCaptionPlacement;
}

function colorizeLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith("//") || trimmed.startsWith("#")) {
    return <span style={{ color: "#64748B" }}>{line}</span>;
  }
  const parts = line.split(
    /(\b(?:export|async|function|const|let|return|await|import|from|if|else|new|type|interface)\b|"[^"]*"|'[^']*')/g
  );
  return parts.map((tok, i) => {
    if (
      /^(export|async|function|const|let|return|await|import|from|if|else|new|type|interface)$/.test(
        tok
      )
    ) {
      return (
        <span key={i} style={{ color: "#C084FC" }}>
          {tok}
        </span>
      );
    }
    if (/^["'].*["']$/.test(tok)) {
      return (
        <span key={i} style={{ color: "#4ADE80" }}>
          {tok}
        </span>
      );
    }
    return (
      <span key={i} style={{ color: "#E2E8F0" }}>
        {tok}
      </span>
    );
  });
}

const STATUS_META: Record<
  CodeLiveStatus,
  {
    icon: typeof CheckCircle2;
    tone: CinemaTone;
    surfaceAccent: StudioSurfaceAccent;
    badgeBg: string;
    textColor: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    tone: "success",
    surfaceAccent: "success",
    badgeBg: KAYAN_COLORS.successDark,
    textColor: "#4ADE80",
  },
  warning: {
    icon: AlertTriangle,
    tone: "brand",
    surfaceAccent: "cta",
    badgeBg: KAYAN_COLORS.warning,
    textColor: "#FCD34D",
  },
  error: {
    icon: XCircle,
    tone: "danger",
    surfaceAccent: "danger",
    badgeBg: KAYAN_COLORS.error,
    textColor: "#FDA4AF",
  },
};

/**
 * Template #4 (v2.0 Cinema Polish): CodeLiveScene
 * Embeds the syntax-highlighted editor inside DeviceFrame (browser window)
 * with generous legible mono typography, paired with a StudioSurface Terminal
 * using AnimatedIcon for success/warning/error states.
 */
export const CodeLiveScene: React.FC<CodeLiveProps> = ({
  theme = "dark",
  stepBadge,
  stepLabel,
  title,
  subtext,
  filename = "kayan-engine.ts",
  lang = "TypeScript",
  lines,
  command = "$ npm run produce -- --render",
  outputBadge = "PASS ✓",
  outputText = "✓ Build clean · 0 errors · Ready to ship",
  status = "success",
  captionClearance = false,
  topClearancePx = 0,
  enableCameraZoom = false,
  showSafeZones = false,
  safeZonePlatform = "reels",
  captionPosition,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const neutral = COLOR_PHILOSOPHY.neutral[theme];
  const pacing = resolveKineticPacing(fps);
  const statusMeta = STATUS_META[status];

  const headSp = spring({
    frame,
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const winDelay = Math.max(2, Math.round(pacing.fastEntrance * 0.45));
  const codeStart = Math.round(durationInFrames * 0.14);
  const codeEnd = Math.round(durationInFrames * 0.65);
  const lineCount = Math.max(1, lines.length);
  const lineStep = Math.max(3, Math.round((codeEnd - codeStart) / lineCount));

  const termStart = Math.round(durationInFrames * 0.64);
  const outStart = termStart + Math.max(4, Math.round(pacing.fastEntrance * 0.7));
  const outSp = spring({
    frame: Math.max(0, frame - outStart),
    fps,
    config: KAYAN_SPRINGS.cinemaTight,
    durationInFrames: pacing.fastEntrance,
  });

  const effectiveCaptionPos: SafeCaptionPlacement =
    captionPosition ?? (topClearancePx > 0 ? "top" : captionClearance ? "bottom" : "none");

  const editorHeight = captionClearance || topClearancePx > 0 ? 500 : 580;

  return (
    <SceneShell
      theme={theme}
      accentHex={COLOR_PHILOSOPHY.accent.info}
      cameraPreset="subtle"
      enableCameraZoom={enableCameraZoom}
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
        {/* Header (RTL Arabic/English safe) */}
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
                fontSize: 36,
                fontWeight: 600,
                color: neutral.inkMuted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Code Editor inside DeviceFrame (always sleek dark IDE contrast, crisp legible font) */}
        <div className="mt-4 flex w-full justify-center">
          <DeviceFrame
            variant="browser"
            theme="dark"
            url={filename}
            badge={lang}
            width={880}
            height={editorHeight}
            perspective3D
            rotateXDeg={2.0}
            rotateYDeg={-2.2}
            livingDrift={false}
            enterDelayFrames={winDelay}
            enterDurationFrames={pacing.fastEntrance}
            viewportPadding="24px 26px"
          >
            <div
              dir="ltr"
              className="flex h-full w-full flex-col justify-center gap-3"
            >
              {lines.map((line, i) => {
                const lStart = codeStart + i * lineStep;
                const lSp = spring({
                  frame: Math.max(0, frame - lStart),
                  fps,
                  config: KAYAN_SPRINGS.cinemaTight,
                  durationInFrames: pacing.fastEntrance,
                });
                const lOp = interpolate(frame, [lStart, lStart + 6], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const isLatest =
                  frame >= lStart && frame < lStart + lineStep + 5;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-5 rounded-xl px-3 py-1"
                    style={{
                      opacity: lOp,
                      transform: `translate3d(${((1 - lSp) * -18).toFixed(1)}px, 0, 0)`,
                      background: isLatest
                        ? "rgba(108, 58, 237, 0.16)"
                        : "transparent",
                      fontFamily: KAYAN_FONTS.mono,
                      fontSize: 27,
                      fontWeight: 600,
                      lineHeight: 1.48,
                      whiteSpace: "pre",
                    }}
                  >
                    <span className="w-7 select-none text-right text-slate-500">
                      {i + 1}
                    </span>
                    <span>{colorizeLine(line)}</span>
                  </div>
                );
              })}
            </div>
          </DeviceFrame>
        </div>

        {/* Bottom Terminal Result Panel inside StudioSurface + AnimatedIcon */}
        <StudioSurface
          theme="dark"
          accent={statusMeta.surfaceAccent}
          animateEntrance
          delayFrames={termStart}
          durationFrames={pacing.fastEntrance}
          dir="ltr"
          padding="20px 26px"
          sheen
          style={{ width: "100%", marginTop: 16 }}
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AnimatedIcon
                  icon={Terminal}
                  tone="neutral"
                  theme="dark"
                  size={24}
                  capsule={false}
                  glow={false}
                  pulse={false}
                  sheen={false}
                  startFrame={termStart}
                />
                <span
                  className="text-slate-200"
                  style={{
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  {command}
                </span>
              </div>
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-white"
                style={{
                  background: statusMeta.badgeBg,
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 20,
                  fontWeight: 900,
                  opacity: interpolate(frame, [outStart, outStart + 6], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `scale(${(0.84 + 0.16 * outSp).toFixed(4)})`,
                }}
              >
                <AnimatedIcon
                  icon={statusMeta.icon}
                  tone="neutral"
                  theme="dark"
                  size={20}
                  color="#FFFFFF"
                  capsule={false}
                  glow={false}
                  pulse={false}
                  sheen={false}
                  startFrame={outStart}
                />
                <span>{outputBadge}</span>
              </div>
            </div>

            <div
              style={{
                opacity: interpolate(frame, [outStart, outStart + 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `translate3d(0, ${((1 - outSp) * 10).toFixed(1)}px, 0)`,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 25,
                fontWeight: 700,
                color: statusMeta.textColor,
              }}
            >
              {outputText}
            </div>
          </div>
        </StudioSurface>
      </div>
    </SceneShell>
  );
};
