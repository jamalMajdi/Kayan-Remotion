/**
 * KAYAN Remotion Studio — Unified Production CLI v3.0 (`scripts/produce.mjs`)
 *
 * Usage:
 *   npm run produce -- <CompositionId> --slug <slug>
 *     [--profile fast|review|final] [--concurrency <N>] [--frames <range>]
 *     [--audio-only] [--inspect] [--render] [--cover-frame <N>] [--out <path>]
 *
 * Profiles:
 *  - `fast`   : rapid dev preview (scale=0.5, crf=28, ultrafast, optional --frames)
 *  - `review` : balanced review render (scale=0.75, crf=23, veryfast + filmstrip)
 *  - `final`  : full 1080x1920 broadcast render (scale=1, crf=18, medium + cover PNG + filmstrip + full report)
 *
 * Outputs:
 *  - `out/<slug>.mp4` (or `--out`)
 *  - `inspect/<slug>-report.json` (structured Production Report on every `--render`)
 *  - `inspect/<slug>-filmstrip.jpg` (when `--inspect` or `--profile review|final`)
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");

const RENDER_PROFILES = {
  fast: {
    name: "fast",
    scale: 0.5,
    crf: 28,
    x264Preset: "ultrafast",
    generateCover: false,
  },
  review: {
    name: "review",
    scale: 0.75,
    crf: 23,
    x264Preset: "veryfast",
    generateCover: false,
  },
  final: {
    name: "final",
    scale: 1,
    crf: 18,
    x264Preset: "medium",
    generateCover: true,
  },
};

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
const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";

const args = process.argv.slice(2);
const compositionId = args.find((a) => !a.startsWith("--"));

function getFlag(name, fallback = null) {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] && !args[idx + 1].startsWith("--") ? args[idx + 1] : fallback;
}

const slug = getFlag("--slug", compositionId ? compositionId.toLowerCase() : null);
const profileName = String(getFlag("--profile", "final")).toLowerCase();
const profile = RENDER_PROFILES[profileName];
const concurrencyArg = getFlag("--concurrency");
const concurrency = concurrencyArg ? Math.max(1, parseInt(concurrencyArg, 10) || 1) : null;
const framesRange = getFlag("--frames");
const audioOnly = args.includes("--audio-only");
const doInspect = args.includes("--inspect");
const doRender = args.includes("--render");
const explicitCover = args.includes("--cover-frame");
const coverFrame = Number(getFlag("--cover-frame", "60"));
const explicitOut = getFlag("--out");

if (!compositionId || !slug) {
  console.error(
    "Usage: npm run produce -- <CompositionId> --slug <slug> [--profile fast|review|final] [--concurrency <N>] [--frames <start-end>] [--audio-only] [--inspect] [--render] [--cover-frame <N>]"
  );
  process.exit(1);
}

if (!profile) {
  console.error(`ERROR: Unknown --profile "${profileName}". Valid profiles: fast | review | final`);
  process.exit(1);
}

const outDir = path.join(STUDIO_ROOT, "out");
const inspectDir = path.join(STUDIO_ROOT, "inspect");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(inspectDir, { recursive: true });

const mp4Path = explicitOut ? path.resolve(STUDIO_ROOT, explicitOut) : path.join(outDir, `${slug}.mp4`);
const coverPath = mp4Path.replace(/\.mp4$/i, "") + "-cover.png";
const filmstripPath = path.join(inspectDir, `${slug}-filmstrip.jpg`);
const reportPath = path.join(inspectDir, `${slug}-report.json`);
const audioConfigPath = path.join(STUDIO_ROOT, "projects", slug, "audio-config.json");
const masterMixPath = path.join(STUDIO_ROOT, "public", "projects", slug, "master_mix.wav");

function detectBlackFrames(filePath) {
  const res = spawnSync(ffmpeg, [
    "-hide_banner", "-nostats", "-i", filePath,
    "-vf", "blackdetect=d=0.10:pix_th=0.10",
    "-an", "-f", "null", "-",
  ], { encoding: "utf8" });
  const text = String(res.stderr || "") + String(res.stdout || "");
  const intervals = [];
  for (const m of text.matchAll(/black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)/g)) {
    intervals.push({
      startSec: Number(m[1]),
      endSec: Number(m[2]),
      durationSec: Number(m[3]),
    });
  }
  return intervals;
}

function measureMp4(filePath, includeBlackCheck = false) {
  const probe = JSON.parse(execFileSync(ffprobe, [
    "-v", "error",
    "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,pix_fmt,width,height,r_frame_rate,nb_frames,sample_rate,channels",
    "-of", "json",
    filePath,
  ], { encoding: "utf8" }));

  const vStream = (probe.streams || []).find((s) => s.codec_type === "video") || {};
  const aStream = (probe.streams || []).find((s) => s.codec_type === "audio") || null;

  let audio = null;
  if (aStream) {
    const res = spawnSync(ffmpeg, [
      "-hide_banner", "-nostats", "-i", filePath,
      "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
      "-f", "null", "-",
    ], { encoding: "utf8" });
    const text = String(res.stderr || "") + String(res.stdout || "");
    const m = text.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);

    const clipRes = spawnSync(ffmpeg, [
      "-hide_banner", "-nostats", "-i", filePath,
      "-vn", "-af", "astats=metadata=0:reset=0",
      "-f", "null", "-",
    ], { encoding: "utf8" });
    const clipText = String(clipRes.stderr || "") + String(clipRes.stdout || "");
    const peakMatches = [...clipText.matchAll(/Peak level dB:\s*(-?[0-9.]+|-inf)/gi)];
    const peakDb = peakMatches.length > 0 ? Number(peakMatches[peakMatches.length - 1][1]) : null;
    const clippingDetected = Number.isFinite(peakDb) && peakDb >= -0.05;

    if (m) {
      try {
        const j = JSON.parse(m[0]);
        audio = {
          codec: aStream.codec_name || "unknown",
          sampleRate: Number(aStream.sample_rate || 0),
          channels: Number(aStream.channels || 0),
          lufs: Number(j.input_i),
          tp: Number(j.input_tp),
          lra: Number(j.input_lra),
          peakLevelDb: peakDb,
          clippingDetected,
        };
      } catch {
        audio = null;
      }
    }
  }

  const [num, den] = String(vStream.r_frame_rate || "30/1").split("/").map(Number);
  const blackIntervals = includeBlackCheck ? detectBlackFrames(filePath) : [];

  return {
    duration: Number(probe.format?.duration || 0),
    sizeBytes: Number(probe.format?.size || 0),
    bitrateKbps: Math.round(Number(probe.format?.bit_rate || 0) / 1000),
    fps: den ? num / den : 30,
    width: Number(vStream.width || 1080),
    height: Number(vStream.height || 1920),
    codec: vStream.codec_name || "unknown",
    pixelFormat: vStream.pix_fmt || "unknown",
    frames: Number(vStream.nb_frames || 0),
    audio,
    blackIntervals,
  };
}

let audioBuildSec = 0;

function buildAudioIfConfigured() {
  if (!fs.existsSync(audioConfigPath)) return false;
  console.log(`\n==================== BUILD AUDIO (${slug}) ====================`);
  const a0 = Date.now();
  execFileSync(process.execPath, [path.join(__dirname, "build-audio.mjs"), slug], {
    cwd: STUDIO_ROOT,
    stdio: "inherit",
  });
  audioBuildSec = Number(((Date.now() - a0) / 1000).toFixed(2));
  return true;
}

function runInspect(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`ERROR: --inspect requires an existing MP4 at ${filePath}`);
    process.exit(1);
  }
  console.log(`\n==================== VISUAL FILMSTRIP INSPECT (${slug}) ====================`);
  const info = measureMp4(filePath, false);
  const dur = Math.max(0.5, info.duration);
  const penultimate = Math.max(0.1, dur - (1.5 / Math.max(1, info.fps)));
  const sampleTimes = [
    dur * 0.06,
    dur * 0.19,
    dur * 0.33,
    dur * 0.47,
    dur * 0.61,
    dur * 0.74,
    dur * 0.87,
    penultimate,
  ].map((t) => Number(Math.min(penultimate, Math.max(0.02, t)).toFixed(3)));

  const tmpFrames = [];
  const ffInputs = [];
  for (let i = 0; i < sampleTimes.length; i++) {
    const t = sampleTimes[i];
    const fPath = path.join(inspectDir, `.tmp-${slug}-f${i}.png`);
    execFileSync(ffmpeg, [
      "-y", "-v", "error",
      "-ss", t.toFixed(3),
      "-i", filePath,
      "-frames:v", "1",
      "-vf", "scale=360:640",
      "-update", "1",
      fPath,
    ]);
    tmpFrames.push(fPath);
    ffInputs.push("-i", fPath);
  }

  execFileSync(ffmpeg, [
    "-y", "-v", "error",
    ...ffInputs,
    "-filter_complex", "[0:v][1:v][2:v][3:v]hstack=inputs=4[top];[4:v][5:v][6:v][7:v]hstack=inputs=4[bot];[top][bot]vstack=inputs=2[out]",
    "-map", "[out]",
    "-q:v", "2",
    filmstripPath,
  ]);
  for (const f of tmpFrames) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
  console.log(`Filmstrip (8 frames @ ${sampleTimes.map((t) => `${t}s`).join(", ")}) -> ${filmstripPath}`);
}

const t0 = Date.now();

// Fast Audio-Only Remux Mode (~2s, 0 frames re-rendered)
if (audioOnly) {
  if (!fs.existsSync(mp4Path)) {
    console.error(`ERROR: --audio-only requires an existing MP4 at ${mp4Path}. Run with --render first.`);
    process.exit(1);
  }
  if (!buildAudioIfConfigured()) {
    console.error(`ERROR: --audio-only requires ${audioConfigPath}`);
    process.exit(1);
  }
  const tmpMp4 = mp4Path.replace(/\.mp4$/i, ".remux-tmp.mp4");
  console.log("\n==================== FAST AUDIO-ONLY REMUX (-c:v copy) ====================");
  execFileSync(ffmpeg, [
    "-y", "-v", "error",
    "-i", mp4Path,
    "-i", masterMixPath,
    "-map", "0:v:0",
    "-map", "1:a:0",
    "-c:v", "copy",
    "-c:a", "aac",
    "-b:a", "192k",
    "-ar", "48000",
    "-movflags", "+faststart",
    "-shortest",
    tmpMp4,
  ], { stdio: "inherit" });
  fs.renameSync(tmpMp4, mp4Path);

  const info = measureMp4(mp4Path, false);
  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log("\n==============================================================");
  console.log(`KAYAN REMOTION STUDIO — AUDIO-ONLY REMUX COMPLETE (${elapsed}s)`);
  console.log("==============================================================");
  console.log(`MP4 Video : ${mp4Path} (${(info.sizeBytes / (1024 * 1024)).toFixed(2)} MB — 0 frames re-rendered)`);
  if (info.audio) {
    console.log(`Audio MP4 : ${info.audio.lufs.toFixed(2)} LUFS | True Peak ${info.audio.tp.toFixed(2)} dBTP | LRA ${info.audio.lra.toFixed(2)} LU`);
  }
  console.log("==============================================================\n");
  process.exit(0);
}

function runRemotion(remotionArgs) {
  if (process.platform === "win32") {
    execFileSync("cmd.exe", ["/d", "/s", "/c", "npx.cmd", "remotion", ...remotionArgs], {
      cwd: STUDIO_ROOT,
      stdio: "inherit",
    });
  } else {
    execFileSync(npxBin, ["remotion", ...remotionArgs], {
      cwd: STUDIO_ROOT,
      stdio: "inherit",
    });
  }
}

let renderSec = null;
if (doRender) {
  buildAudioIfConfigured();
  console.log(
    `\n==================== REMOTION RENDER (${compositionId} · profile=${profile.name}${concurrency ? ` · concurrency=${concurrency}` : ""}${framesRange ? ` · frames=${framesRange}` : ""}) ====================`
  );
  const remotionArgs = [
    "render",
    compositionId,
    mp4Path,
    "--codec=h264",
    "--pixel-format=yuv420p",
    `--scale=${profile.scale}`,
    `--crf=${profile.crf}`,
    `--x264-preset=${profile.x264Preset}`,
  ];
  if (concurrency) {
    remotionArgs.push(`--concurrency=${concurrency}`);
  }
  if (framesRange) {
    remotionArgs.push(`--frames=${framesRange}`);
  }

  const r0 = Date.now();
  runRemotion(remotionArgs);
  renderSec = Number(((Date.now() - r0) / 1000).toFixed(2));

  if (profile.generateCover || explicitCover) {
    console.log(`\n==================== EXTRACT COVER PNG (@ frame ${coverFrame} via FFmpeg) ====================`);
    const probeCover = measureMp4(mp4Path, false);
    const coverSec = Math.min(
      Math.max(0, probeCover.duration - 0.05),
      coverFrame / Math.max(1, probeCover.fps)
    );
    execFileSync(ffmpeg, [
      "-y", "-v", "error",
      "-ss", coverSec.toFixed(3),
      "-i", mp4Path,
      "-frames:v", "1",
      "-update", "1",
      coverPath,
    ]);
    console.log(`Cover PNG -> ${coverPath}`);
  }
} else if (!doInspect) {
  buildAudioIfConfigured();
}

if (doInspect) {
  runInspect(mp4Path);
}

if (fs.existsSync(mp4Path)) {
  const info = measureMp4(mp4Path, doRender);
  const totalSec = Number(((Date.now() - t0) / 1000).toFixed(2));

  const truePeakOk = info.audio ? info.audio.tp <= -1.0 : true;
  const clippingOk = info.audio ? !info.audio.clippingDetected : true;
  const durationOk = info.duration > 0;
  const audioStreamOk = Boolean(info.audio);
  const blackOk = info.blackIntervals.length === 0;
  const warnings = [];
  if (!audioStreamOk) warnings.push("No audio stream detected in output MP4");
  if (!truePeakOk) warnings.push(`True Peak ${info.audio.tp} dBTP exceeds -1.0 dBTP`);
  if (!clippingOk) warnings.push(`Audio clipping detected (peak ${info.audio.peakLevelDb} dB)`);
  if (!blackOk) warnings.push(`Detected ${info.blackIntervals.length} black-frame interval(s)`);

  const validationPassed = durationOk && truePeakOk && clippingOk && blackOk;

  if (doRender) {
    const report = {
      generatedAt: new Date().toISOString(),
      slug,
      compositionId,
      profile: profile.name,
      concurrency,
      framesRange: framesRange || "all",
      outputPath: path.relative(STUDIO_ROOT, mp4Path),
      video: {
        width: info.width,
        height: info.height,
        fps: info.fps,
        frames: info.frames,
        durationSec: Number(info.duration.toFixed(3)),
        codec: info.codec,
        pixelFormat: info.pixelFormat,
        bitrateKbps: info.bitrateKbps,
        sizeBytes: info.sizeBytes,
        sizeMB: Number((info.sizeBytes / (1024 * 1024)).toFixed(2)),
      },
      audio: info.audio
        ? {
            codec: info.audio.codec,
            sampleRate: info.audio.sampleRate,
            channels: info.audio.channels,
            lufs: Number(info.audio.lufs.toFixed(2)),
            truePeakDbtp: Number(info.audio.tp.toFixed(2)),
            lra: Number(info.audio.lra.toFixed(2)),
            peakLevelDb: info.audio.peakLevelDb,
            clippingDetected: info.audio.clippingDetected,
          }
        : null,
      timings: {
        audioBuildSec,
        renderSec,
        totalSec,
      },
      artifacts: {
        coverPng: fs.existsSync(coverPath) ? path.relative(STUDIO_ROOT, coverPath) : null,
        filmstripJpg: fs.existsSync(filmstripPath) ? path.relative(STUDIO_ROOT, filmstripPath) : null,
      },
      validation: {
        passed: validationPassed,
        durationOk,
        audioStreamOk,
        truePeakOk,
        clippingOk,
        blackFramesCount: info.blackIntervals.length,
        blackIntervals: info.blackIntervals,
        warnings,
      },
    };
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
  }

  console.log("\n==============================================================");
  console.log(`KAYAN REMOTION STUDIO — PRODUCTION SUMMARY (${totalSec}s)`);
  console.log("==============================================================");
  console.log(`Composition : ${compositionId} (${info.width}x${info.height} @ ${info.fps} FPS, ${info.frames} frames, ${info.duration.toFixed(2)}s)`);
  console.log(`Profile     : ${profile.name} (scale=${profile.scale}, crf=${profile.crf}, preset=${profile.x264Preset}${concurrency ? `, concurrency=${concurrency}` : ""})`);
  if (renderSec !== null) {
    console.log(`Timings     : Audio ${audioBuildSec}s | Render ${renderSec}s | Total ${totalSec}s`);
  }
  console.log(`MP4 Video   : ${mp4Path} (${(info.sizeBytes / (1024 * 1024)).toFixed(2)} MB, ${info.codec}/${info.pixelFormat})`);
  console.log(`Cover PNG   : ${fs.existsSync(coverPath) ? `${coverPath} (${(fs.statSync(coverPath).size / 1024).toFixed(1)} KB)` : "not generated"}`);
  console.log(`Filmstrip   : ${fs.existsSync(filmstripPath) ? filmstripPath : "not generated"}`);
  if (doRender) {
    console.log(`Report JSON : ${reportPath}`);
  }
  if (info.audio) {
    console.log(`Audio MP4   : ${info.audio.lufs.toFixed(2)} LUFS | True Peak ${info.audio.tp.toFixed(2)} dBTP | LRA ${info.audio.lra.toFixed(2)} LU | Clipping: ${info.audio.clippingDetected ? "YES" : "NONE"}`);
  }
  console.log(`Validation  : ${validationPassed ? "PASS" : "WARN/FAIL"}${warnings.length ? ` (${warnings.join("; ")})` : ""}`);
  console.log("==============================================================\n");
}
