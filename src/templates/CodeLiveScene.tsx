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
  captionClearance?: boolean;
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

/**
 * Template #4: CodeLiveScene
 * Syntax-colored code editor whose lines appear progressively one by one,
 * followed by a bottom Terminal panel popping in with green ✓ success output.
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
  captionClearance = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isLight = theme === "light";

  const headSp = spring({ frame, fps, config: KAYAN_SPRINGS.snappy });
  const winDelay = Math.round(fps * 0.14);
  const winSp = spring({
    frame: Math.max(0, frame - winDelay),
    fps,
    config: KAYAN_SPRINGS.snappy,
  });

  const codeStart = Math.round(durationInFrames * 0.14);
  const codeEnd = Math.round(durationInFrames * 0.68);
  const lineCount = Math.max(1, lines.length);
  const lineStep = Math.max(4, Math.round((codeEnd - codeStart) / lineCount));

  const termStart = Math.round(durationInFrames * 0.66);
  const termSp = spring({
    frame: Math.max(0, frame - termStart),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });
  const outStart = termStart + Math.round(fps * 0.24);
  const outSp = spring({
    frame: Math.max(0, frame - outStart),
    fps,
    config: KAYAN_SPRINGS.bouncy,
  });

  return (
    <SceneShell theme={theme} accentHex={KAYAN_COLORS.info}>
      <div
        className="flex h-full w-full flex-col items-center justify-between py-2"
        style={{ paddingBottom: captionClearance ? 170 : 18 }}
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
              fontSize: 80,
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
                fontSize: 38,
                fontWeight: 600,
                color: isLight ? KAYAN_COLORS.lightMuted : KAYAN_COLORS.muted,
              }}
            >
              {subtext}
            </p>
          )}
        </div>

        {/* Code Editor Window (always sleek dark IDE contrast on both dark & light themes!) */}
        <div
          dir="ltr"
          className="mt-4 flex w-full flex-1 flex-col overflow-hidden rounded-[28px]"
          style={{
            background: "#0D1117",
            border: isLight
              ? "2px solid rgba(15, 23, 42, 0.16)"
              : "2px solid rgba(56, 189, 248, 0.36)",
            boxShadow: isLight
              ? "0 24px 64px rgba(15, 23, 42, 0.18)"
              : "0 28px 76px rgba(0, 0, 0, 0.80), 0 0 42px rgba(56, 189, 248, 0.14)",
            opacity: interpolate(frame, [winDelay, winDelay + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - winSp) * 40).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * winSp).toFixed(4)})`,
          }}
        >
          {/* Editor Titlebar */}
          <div
            className="flex h-[58px] items-center justify-between px-6"
            style={{
              background: "rgba(255, 255, 255, 0.04)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-full bg-[#F43F5E]" />
              <span className="h-3.5 w-3.5 rounded-full bg-[#F59E0B]" />
              <span className="h-3.5 w-3.5 rounded-full bg-[#22C55E]" />
              <span
                className="ml-3 text-slate-300"
                style={{
                  fontFamily: KAYAN_FONTS.mono,
                  fontSize: 22,
                  fontWeight: 700,
                }}
              >
                {filename}
              </span>
            </div>
            <span
              className="rounded-full px-4 py-1"
              style={{
                background: "rgba(56, 189, 248, 0.16)",
                border: "1px solid rgba(56, 189, 248, 0.45)",
                color: KAYAN_COLORS.info,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 19,
                fontWeight: 800,
              }}
            >
              {lang}
            </span>
          </div>

          {/* Progressive Code Lines */}
          <div className="flex flex-1 flex-col justify-center gap-2.5 px-7 py-6">
            {lines.map((line, i) => {
              const lStart = codeStart + i * lineStep;
              const lSp = spring({
                frame: Math.max(0, frame - lStart),
                fps,
                config: KAYAN_SPRINGS.snappy,
              });
              const lOp = interpolate(frame, [lStart, lStart + 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const isLatest =
                frame >= lStart && frame < lStart + lineStep + 6;
              return (
                <div
                  key={i}
                  className="flex items-center gap-5 rounded-xl px-3 py-1"
                  style={{
                    opacity: lOp,
                    transform: `translate3d(${((1 - lSp) * -22).toFixed(1)}px, 0, 0)`,
                    background: isLatest
                      ? "rgba(108, 58, 237, 0.18)"
                      : "transparent",
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 27,
                    fontWeight: 600,
                    lineHeight: 1.48,
                    whiteSpace: "pre",
                  }}
                >
                  <span className="w-7 select-none text-right text-slate-600">
                    {i + 1}
                  </span>
                  <span>{colorizeLine(line)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Terminal Result Panel */}
        <div
          dir="ltr"
          className="mt-5 flex w-full flex-col gap-3 rounded-[24px] px-7 py-5"
          style={{
            background: "#090D14",
            border: `2px solid ${KAYAN_COLORS.success}88`,
            boxShadow: "0 20px 52px rgba(34, 197, 94, 0.18)",
            opacity: interpolate(frame, [termStart, termStart + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translate3d(0, ${((1 - termSp) * 32).toFixed(1)}px, 0)`,
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <span
              className="text-slate-300"
              style={{
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {command}
            </span>
            <span
              className="whitespace-nowrap rounded-full px-4 py-1 text-white"
              style={{
                background: KAYAN_COLORS.successDark,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 21,
                fontWeight: 900,
                opacity: interpolate(frame, [outStart, outStart + 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `scale(${(0.7 + 0.3 * outSp).toFixed(4)})`,
              }}
            >
              {outputBadge}
            </span>
          </div>
          <div
            style={{
              opacity: interpolate(frame, [outStart, outStart + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${((1 - outSp) * 14).toFixed(1)}px, 0)`,
              fontFamily: KAYAN_FONTS.mono,
              fontSize: 25,
              fontWeight: 700,
              color: "#4ADE80",
            }}
          >
            {outputText}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
