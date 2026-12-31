/**
 * KAYAN Remotion Studio — CPU-Only Visual Regression Helper (`scripts/visual-diff.mjs`)
 * Compares a reference still and a candidate still using FFmpeg `ssim` + `psnr`
 * (auto-scaling candidate to reference resolution if needed).
 *
 * Usage:
 *   node scripts/visual-diff.mjs <reference.png|jpg> <candidate.png|jpg> [--warn-ssim 0.85] [--fail-ssim 0.40] [--strict] [--json]
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");

function resolveBin(name) {
  if (process.platform === "win32" && process.env.LOCALAPPDATA) {
    const candidate = path.join(
      process.env.LOCALAPPDATA,
      "Programs",
      "OpenDirector",
      "resources",
      "runtime",
      "bin",
      `${name}.exe`
    );
    if (fs.existsSync(candidate)) return candidate;
  }
  return name;
}

const ffmpeg = resolveBin("ffmpeg");
const ffprobe = resolveBin("ffprobe");

function probeDims(imgPath) {
  const raw = execFileSync(ffprobe, [
    "-v", "error",
    "-select_streams", "v:0",
    "-show_entries", "stream=width,height",
    "-of", "json",
    imgPath,
  ], { encoding: "utf8" });
  const s = JSON.parse(raw).streams?.[0] || {};
  return { width: Number(s.width || 0), height: Number(s.height || 0) };
}

export function compareImages(refPath, candPath, options = {}) {
  const absRef = path.resolve(STUDIO_ROOT, refPath);
  const absCand = path.resolve(STUDIO_ROOT, candPath);
  if (!fs.existsSync(absRef)) {
    throw new Error(`Reference image not found: ${absRef}`);
  }
  if (!fs.existsSync(absCand)) {
    throw new Error(`Candidate image not found: ${absCand}`);
  }

  const refDim = probeDims(absRef);
  const candDim = probeDims(absCand);
  const warnSsim = Number(options.warnSsim ?? 0.85);
  const failSsim = Number(options.failSsim ?? 0.4);

  const scaleCand =
    candDim.width !== refDim.width || candDim.height !== refDim.height
      ? `scale=${refDim.width}:${refDim.height},`
      : "";

  const filterGraph =
    `[0:v]format=yuv420p,split=2[r1][r2];` +
    `[1:v]${scaleCand}format=yuv420p,split=2[c1][c2];` +
    `[r1][c1]ssim;[r2][c2]psnr`;

  const res = spawnSync(ffmpeg, [
    "-hide_banner", "-nostats",
    "-i", absRef,
    "-i", absCand,
    "-lavfi", filterGraph,
    "-f", "null", "-",
  ], { encoding: "utf8" });

  const log = String(res.stderr || "") + String(res.stdout || "");
  const ssimMatch = log.match(/SSIM\s+Y:([0-9.]+).*?U:([0-9.]+).*?V:([0-9.]+).*?All:([0-9.]+)/i);
  const psnrMatch = log.match(/PSNR\s+y:([0-9.]+|inf)\s+u:([0-9.]+|inf)\s+v:([0-9.]+|inf)\s+average:([0-9.]+|inf)/i);

  if (!ssimMatch) {
    throw new Error(`Failed to compute SSIM via FFmpeg.\n${log.slice(-500)}`);
  }

  const ssimAll = Number(ssimMatch[4]);
  const psnrAvgRaw = psnrMatch ? psnrMatch[4] : "n/a";
  const psnrAvg = psnrAvgRaw === "inf" ? Infinity : Number(psnrAvgRaw);

  let status = "MATCH";
  if (ssimAll >= 0.999) status = "IDENTICAL";
  else if (ssimAll >= warnSsim) status = "MINOR_VARIATION";
  else if (ssimAll >= failSsim) status = "WARNING_VISUAL_CHANGE";
  else status = "MAJOR_REGRESSION_SUSPECTED";

  return {
    reference: path.relative(STUDIO_ROOT, absRef),
    candidate: path.relative(STUDIO_ROOT, absCand),
    referenceDims: `${refDim.width}x${refDim.height}`,
    candidateDims: `${candDim.width}x${candDim.height}`,
    ssim: {
      y: Number(ssimMatch[1]),
      u: Number(ssimMatch[2]),
      v: Number(ssimMatch[3]),
      all: ssimAll,
    },
    psnrAverageDb: psnrAvg === Infinity ? "inf" : Number(psnrAvg.toFixed(2)),
    thresholds: { warnSsim, failSsim },
    status,
    passed: ssimAll >= failSsim,
  };
}

// Direct CLI entry point
const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const args = process.argv.slice(2);
  const positional = args.filter((a, i) => {
    if (a.startsWith("--")) return false;
    const prev = args[i - 1];
    return prev !== "--warn-ssim" && prev !== "--fail-ssim";
  });

  if (positional.length < 2) {
    console.error("Usage: node scripts/visual-diff.mjs <reference> <candidate> [--warn-ssim 0.85] [--fail-ssim 0.40] [--strict] [--json]");
    process.exit(1);
  }

  const getFlag = (name, fb) => {
    const idx = args.indexOf(name);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fb;
  };
  const warnSsim = Number(getFlag("--warn-ssim", "0.85"));
  const failSsim = Number(getFlag("--fail-ssim", "0.40"));
  const strict = args.includes("--strict");
  const asJson = args.includes("--json");

  try {
    const result = compareImages(positional[0], positional[1], { warnSsim, failSsim });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log("\n=== KAYAN VISUAL DIFF (FFmpeg SSIM / PSNR) ===");
      console.log(`Reference : ${result.reference} (${result.referenceDims})`);
      console.log(`Candidate : ${result.candidate} (${result.candidateDims})`);
      console.log(`SSIM All  : ${result.ssim.all.toFixed(4)} (Y:${result.ssim.y.toFixed(4)} U:${result.ssim.u.toFixed(4)} V:${result.ssim.v.toFixed(4)})`);
      console.log(`PSNR Avg  : ${result.psnrAverageDb} dB`);
      console.log(`Status    : ${result.status}`);
      console.log("==============================================\n");
    }
    const ok = strict ? result.ssim.all >= warnSsim : result.passed;
    process.exit(ok ? 0 : 1);
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}
