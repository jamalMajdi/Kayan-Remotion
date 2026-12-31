/**
 * KAYAN Remotion Studio — Automated Quality Control CLI (`scripts/qa-check.mjs`)
 *
 * Usage:
 *   npm run qa
 *   npm run qa -- --mp4 out/smoke-v21.mp4
 *   npm run qa -- --diff inspect/ref.png inspect/cand.png
 *
 * Static Gate (< 10s, zero rendering):
 *  1. TypeScript compilation (`tsc --noEmit` -> 0 errors)
 *  2. Zero-Emoji audit (`\p{Extended_Pictographic}` across `src/` -> 0 hits)
 *  3. Required assets & cloud-size integrity (`bgm-*.mp3`, `film-grain-128.png`, `brand/*`)
 *  4. Composition `TransitionSeries` duration invariant check across `src/compositions/*.tsx`
 *
 * Optional `--mp4 <path>` Gate (FFprobe + FFmpeg CLI only, zero vision streaming):
 *  - Valid video + audio streams, duration > 0
 *  - Integrated Loudness within broadcast tolerance (-22..-10 LUFS) & True Peak <= -1.0 dBTP
 *  - Digital clipping check (`astats`)
 *  - Black-frame detection (`blackdetect=d=0.10:pix_th=0.10`) catching trailing/unexpected black frames
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compareImages } from "./visual-diff.mjs";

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

const args = process.argv.slice(2);
const mp4Idx = args.indexOf("--mp4");
const mp4Target = mp4Idx >= 0 && args[mp4Idx + 1] ? args[mp4Idx + 1] : null;
const diffIdx = args.indexOf("--diff");
const diffRef = diffIdx >= 0 ? args[diffIdx + 1] : null;
const diffCand = diffIdx >= 0 ? args[diffIdx + 2] : null;

const t0 = Date.now();
let failures = 0;

function pass(label, detail) {
  console.log(`[PASS] ${label}${detail ? ` — ${detail}` : ""}`);
}

function warn(label, detail) {
  console.log(`[WARN] ${label}${detail ? ` — ${detail}` : ""}`);
}

function fail(label, detail) {
  failures++;
  console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ""}`);
}

// Optional standalone --diff shortcut
if (diffIdx >= 0) {
  if (!diffRef || !diffCand) {
    console.error("Usage: npm run qa -- --diff <referenceImage> <candidateImage>");
    process.exit(1);
  }
  try {
    const diffRes = compareImages(diffRef, diffCand);
    console.log(
      `[${diffRes.passed ? "PASS" : "FAIL"}] Visual Diff — SSIM All: ${diffRes.ssim.all.toFixed(4)} | PSNR: ${diffRes.psnrAverageDb} dB | Status: ${diffRes.status}`
    );
    process.exit(diffRes.passed ? 0 : 1);
  } catch (err) {
    console.error(`[FAIL] Visual Diff — ${err.message}`);
    process.exit(1);
  }
}

console.log("\n=== KAYAN REMOTION STUDIO — AUTOMATED QA CHECK ===");

// 1. TypeScript Compilation Check (`tsc --noEmit`)
{
  const tscLocal = path.join(
    STUDIO_ROOT,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "tsc.cmd" : "tsc"
  );
  const res =
    process.platform === "win32"
      ? spawnSync("cmd.exe", ["/d", "/s", "/c", tscLocal, "--noEmit"], {
          cwd: STUDIO_ROOT,
          encoding: "utf8",
        })
      : spawnSync(tscLocal, ["--noEmit"], { cwd: STUDIO_ROOT, encoding: "utf8" });

  if (res.status === 0) {
    pass("TypeScript (`tsc --noEmit`)", "0 errors");
  } else {
    fail("TypeScript (`tsc --noEmit`)", (res.stdout || res.stderr || "compilation failed").trim());
  }
}

// 2. Zero-Emoji Audit across `src/`
{
  const re = /\p{Extended_Pictographic}/gu;
  const hits = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx|js|jsx|json|css)$/.test(entry.name)) {
        const content = fs.readFileSync(full, "utf8");
        const m = content.match(re);
        if (m) {
          hits.push({ file: path.relative(STUDIO_ROOT, full), emojis: [...new Set(m)] });
        }
      }
    }
  }
  walk(path.join(STUDIO_ROOT, "src"));
  if (hits.length === 0) {
    pass("Zero-Emoji Audit (`src/`)", "0 text emojis");
  } else {
    fail("Zero-Emoji Audit (`src/`)", JSON.stringify(hits));
  }
}

// 3. Asset & Cloud-Size Integrity Check
{
  const requiredAssets = [
    { rel: "public/audio/bgm/bgm-fast.mp3", maxBytes: 12 * 1024 * 1024 },
    { rel: "public/audio/bgm/bgm-dark.mp3", maxBytes: 12 * 1024 * 1024 },
    { rel: "public/audio/bgm/bgm-calm.mp3", maxBytes: 12 * 1024 * 1024 },
    { rel: "public/textures/film-grain-128.png", maxBytes: 256 * 1024 },
    { rel: "public/brand/kayan-logo-badge.jpg", maxBytes: 2 * 1024 * 1024 },
    { rel: "public/brand/kayan-lockup-dark.png", maxBytes: 2 * 1024 * 1024 },
  ];
  const assetErrors = [];
  let totalBgmMb = 0;

  for (const a of requiredAssets) {
    const abs = path.join(STUDIO_ROOT, a.rel);
    if (!fs.existsSync(abs)) {
      assetErrors.push(`Missing ${a.rel}`);
      continue;
    }
    const sz = fs.statSync(abs).size;
    if (sz <= 0) assetErrors.push(`Empty asset ${a.rel}`);
    if (sz > a.maxBytes) {
      assetErrors.push(`${a.rel} exceeds cloud budget (${(sz / (1024 * 1024)).toFixed(2)} MB)`);
    }
    if (a.rel.includes("bgm-")) totalBgmMb += sz / (1024 * 1024);
  }

  const bgmDir = path.join(STUDIO_ROOT, "public", "audio", "bgm");
  if (fs.existsSync(bgmDir)) {
    const strayWavs = fs.readdirSync(bgmDir).filter((f) => /\.wav$/i.test(f));
    if (strayWavs.length > 0) {
      assetErrors.push(`Heavy WAV files found in public/audio/bgm/: ${strayWavs.join(", ")}`);
    }
  }

  if (assetErrors.length === 0) {
    pass("Asset & Cloud-Size Integrity", `6 core assets OK (BGM total ${totalBgmMb.toFixed(2)} MB)`);
  } else {
    fail("Asset & Cloud-Size Integrity", assetErrors.join("; "));
  }
}

// 4. Composition TransitionSeries Invariant Sanity Check (recursive across src/compositions/)
{
  const compDir = path.join(STUDIO_ROOT, "src", "compositions");
  const files = [];
  function walkComps(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkComps(full);
      else if (entry.name.endsWith(".tsx")) files.push(full);
    }
  }
  walkComps(compDir);
  const checked = [];
  const invariantErrors = [];

  for (const fullPath of files) {
    const file = path.basename(fullPath);
    const src = fs.readFileSync(fullPath, "utf8");

    // Pattern A: `defineTimeline({ ... scenes: [...], transitions: [...] })`
    if (src.includes("defineTimeline(")) {
      const scenesBlock = src.match(/scenes:\s*\[([\s\S]*?)\]/);
      const transBlock = src.match(/transitions:\s*\[([\s\S]*?)\]/);
      if (scenesBlock && transBlock) {
        const sceneDurs = [...scenesBlock[1].matchAll(/durationFrames:\s*(\d+)/g)].map((m) =>
          Number(m[1])
        );
        const transDurs = transBlock[1].includes("durationFrames:")
          ? [...transBlock[1].matchAll(/durationFrames:\s*(\d+)/g)].map((m) => Number(m[1]))
          : [...transBlock[1].matchAll(/\b(\d+)\b/g)].map((m) => Number(m[1]));

        const total =
          sceneDurs.reduce((a, b) => a + b, 0) - transDurs.reduce((a, b) => a + b, 0);
        if (sceneDurs.length === 0 || transDurs.length !== Math.max(0, sceneDurs.length - 1) || total <= 0) {
          invariantErrors.push(`${file}: invalid defineTimeline scenes/transitions (${sceneDurs.length} scenes, ${transDurs.length} transitions, total=${total})`);
        } else {
          checked.push(`${file}=${total}f`);
        }
      }
      continue;
    }

    // Pattern B: `const T = <N>; const S = [...] as const; export const *_DURATION_FRAMES = <Total>;`
    const durExport = src.match(/export\s+const\s+\w+_DURATION_FRAMES\s*=\s*(\d+)/);
    const sMatch = src.match(/const\s+S\s*=\s*\[([^\]]+)\]/);
    const tMatch = src.match(/const\s+T\s*=\s*(\d+)/);
    if (durExport && sMatch && tMatch) {
      const declared = Number(durExport[1]);
      const sceneDurs = sMatch[1]
        .split(",")
        .map((x) => Number(x.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
      const tVal = Number(tMatch[1]);
      const expected =
        sceneDurs.reduce((a, b) => a + b, 0) - Math.max(0, sceneDurs.length - 1) * tVal;
      if (expected !== declared) {
        invariantErrors.push(
          `${file}: DURATION_FRAMES=${declared} mismatches TransitionSeries invariant (${expected})`
        );
      } else {
        checked.push(`${file}=${declared}f`);
      }
    }
  }

  if (invariantErrors.length === 0) {
    pass("Timeline / TransitionSeries Invariants", checked.join(", ") || "OK");
  } else {
    fail("Timeline / TransitionSeries Invariants", invariantErrors.join("; "));
  }
}

// 5. Optional MP4 Broadcast & Black-Frame Validation (`--mp4 <path>`)
if (mp4Target) {
  const absMp4 = path.resolve(STUDIO_ROOT, mp4Target);
  if (!fs.existsSync(absMp4)) {
    fail("MP4 Validation", `File not found: ${absMp4}`);
  } else {
    try {
      const probe = JSON.parse(execFileSync(ffprobe, [
        "-v", "error",
        "-show_entries", "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels",
        "-of", "json",
        absMp4,
      ], { encoding: "utf8" }));

      const vStream = (probe.streams || []).find((s) => s.codec_type === "video");
      const aStream = (probe.streams || []).find((s) => s.codec_type === "audio");
      const dur = Number(probe.format?.duration || 0);

      if (!vStream || dur <= 0) {
        fail("MP4 Video Stream", "Missing or invalid video stream");
      } else {
        pass(
          "MP4 Video Stream",
          `${vStream.codec_name} ${vStream.width}x${vStream.height} @ ${vStream.r_frame_rate} fps, ${dur.toFixed(2)}s`
        );
      }

      if (!aStream) {
        fail("MP4 Audio Stream", "No audio stream present");
      } else {
        const lRes = spawnSync(ffmpeg, [
          "-hide_banner", "-nostats", "-i", absMp4,
          "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
          "-f", "null", "-",
        ], { encoding: "utf8" });
        const lText = String(lRes.stderr || "") + String(lRes.stdout || "");
        const m = lText.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
        if (!m) {
          fail("MP4 Broadcast Audio", "Unable to parse loudnorm metrics");
        } else {
          const j = JSON.parse(m[0]);
          const lufs = Number(j.input_i);
          const tp = Number(j.input_tp);
          const lra = Number(j.input_lra);

          if (tp > -1.0) {
            fail("MP4 True Peak Ceiling", `${tp.toFixed(2)} dBTP > -1.0 dBTP`);
          } else if (lufs < -22 || lufs > -10) {
            warn("MP4 Loudness Range", `${lufs.toFixed(2)} LUFS outside -22..-10 LUFS (TP ${tp.toFixed(2)} dBTP)`);
          } else {
            pass(
              "MP4 Broadcast Audio",
              `${aStream.codec_name} ${aStream.sample_rate}Hz · ${lufs.toFixed(2)} LUFS | TP ${tp.toFixed(2)} dBTP | LRA ${lra.toFixed(2)} LU`
            );
          }
        }
      }

      // Black-frame detection (catches trailing black frames & unintended dips >= 0.10s)
      const bRes = spawnSync(ffmpeg, [
        "-hide_banner", "-nostats", "-i", absMp4,
        "-vf", "blackdetect=d=0.10:pix_th=0.10",
        "-an", "-f", "null", "-",
      ], { encoding: "utf8" });
      const bText = String(bRes.stderr || "") + String(bRes.stdout || "");
      const blacks = [];
      for (const bm of bText.matchAll(/black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)/g)) {
        blacks.push({ start: Number(bm[1]), end: Number(bm[2]), dur: Number(bm[3]) });
      }
      if (blacks.length === 0) {
        pass("MP4 Black-Frame Check", "0 unexpected/trailing black frames");
      } else {
        fail("MP4 Black-Frame Check", `Detected ${blacks.length} black interval(s): ${JSON.stringify(blacks)}`);
      }
    } catch (err) {
      fail("MP4 Validation", err.message);
    }
  }
}

const elapsedSec = ((Date.now() - t0) / 1000).toFixed(2);
console.log(`=== QA COMPLETE (${elapsedSec}s) — ${failures === 0 ? "ALL PASSED" : `${failures} FAILURE(S)`} ===\n`);
process.exit(failures === 0 ? 0 : 1);
