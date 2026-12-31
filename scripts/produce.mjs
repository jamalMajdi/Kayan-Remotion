/**
 * KAYAN Remotion Studio — Unified Production CLI (`scripts/produce.mjs`)
 *
 * Usage:
 *   npm run produce -- <CompositionId> --slug <slug> [--audio-only] [--inspect] [--render] [--cover-frame <N>] [--out <path>]
 *
 * Modes:
 *  - `--audio-only`: Rebuilds `public/projects/<slug>/master_mix.wav` and remuxes it
 *                    into existing `out/<slug>.mp4` with `-c:v copy` (~2s, 0 frames re-rendered!).
 *  - `--render`    : Builds audio (if `projects/<slug>/audio-config.json` exists),
 *                    renders H.264 `yuv420p` MP4 via Remotion, extracts Cover PNG,
 *                    and prints timing + LUFS + True Peak report.
 *  - `--inspect`   : Extracts 8-frame `inspect/<slug>-filmstrip.jpg` including the
 *                    penultimate frame to verify zero black trailing frames.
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
const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";

const args = process.argv.slice(2);
const compositionId = args.find((a) => !a.startsWith("--"));

function getFlag(name, fallback = null) {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] && !args[idx + 1].startsWith("--") ? args[idx + 1] : fallback;
}

const slug = getFlag("--slug", compositionId ? compositionId.toLowerCase() : null);
const audioOnly = args.includes("--audio-only");
const doInspect = args.includes("--inspect");
const doRender = args.includes("--render");
const coverFrame = Number(getFlag("--cover-frame", "60"));
const explicitOut = getFlag("--out");

if (!compositionId || !slug) {
  console.error("Usage: npm run produce -- <CompositionId> --slug <slug> [--audio-only] [--inspect] [--render] [--cover-frame <N>]");
  process.exit(1);
}

const outDir = path.join(STUDIO_ROOT, "out");
const inspectDir = path.join(STUDIO_ROOT, "inspect");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(inspectDir, { recursive: true });

const mp4Path = explicitOut ? path.resolve(STUDIO_ROOT, explicitOut) : path.join(outDir, `${slug}.mp4`);
const coverPath = mp4Path.replace(/\.mp4$/i, "") + "-cover.png";
const filmstripPath = path.join(inspectDir, `${slug}-filmstrip.jpg`);
const audioConfigPath = path.join(STUDIO_ROOT, "projects", slug, "audio-config.json");
const masterMixPath = path.join(STUDIO_ROOT, "public", "projects", slug, "master_mix.wav");

function measureMp4(filePath) {
  const probe = JSON.parse(execFileSync(ffprobe, [
    "-v", "error",
    "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames",
    "-of", "json",
    filePath,
  ], { encoding: "utf8" }));

  const vStream = (probe.streams || []).find((s) => s.codec_type === "video") || {};
  const res = spawnSync(ffmpeg, [
    "-hide_banner", "-nostats", "-i", filePath,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
    "-f", "null", "-",
  ], { encoding: "utf8" });
  const text = String(res.stderr || "") + String(res.stdout || "");
  const m = text.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  let audio = null;
  if (m) {
    try {
      const j = JSON.parse(m[0]);
      audio = { lufs: Number(j.input_i), tp: Number(j.input_tp), lra: Number(j.input_lra) };
    } catch {
      audio = null;
    }
  }
  const [num, den] = String(vStream.r_frame_rate || "30/1").split("/").map(Number);
  return {
    duration: Number(probe.format?.duration || 0),
    sizeBytes: Number(probe.format?.size || 0),
    fps: den ? num / den : 30,
    width: Number(vStream.width || 1080),
    height: Number(vStream.height || 1920),
    frames: Number(vStream.nb_frames || 0),
    audio,
  };
}

function buildAudioIfConfigured() {
  if (!fs.existsSync(audioConfigPath)) return false;
  console.log(`\n==================== BUILD AUDIO (${slug}) ====================`);
  execFileSync(process.execPath, [path.join(__dirname, "build-audio.mjs"), slug], {
    cwd: STUDIO_ROOT,
    stdio: "inherit",
  });
  return true;
}

function runInspect(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`ERROR: --inspect requires an existing MP4 at ${filePath}`);
    process.exit(1);
  }
  console.log(`\n==================== VISUAL FILMSTRIP INSPECT (${slug}) ====================`);
  const info = measureMp4(filePath);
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

  const info = measureMp4(mp4Path);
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
  console.log(`\n==================== REMOTION RENDER (${compositionId}) ====================`);
  const r0 = Date.now();
  runRemotion(["render", compositionId, mp4Path, "--codec=h264", "--pixel-format=yuv420p"]);
  renderSec = ((Date.now() - r0) / 1000).toFixed(2);

  console.log(`\n==================== EXTRACT COVER PNG (@ frame ${coverFrame} via FFmpeg) ====================`);
  const probeCover = measureMp4(mp4Path);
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
} else if (!doInspect) {
  buildAudioIfConfigured();
}

if (doInspect) {
  runInspect(mp4Path);
}

if (fs.existsSync(mp4Path)) {
  const info = measureMp4(mp4Path);
  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log("\n==============================================================");
  console.log(`KAYAN REMOTION STUDIO — PRODUCTION SUMMARY (${elapsed}s)`);
  console.log("==============================================================");
  console.log(`Composition : ${compositionId} (${info.width}x${info.height} @ ${info.fps} FPS, ${info.frames} frames, ${info.duration.toFixed(2)}s)`);
  if (renderSec) console.log(`Render Time : ${renderSec}s`);
  console.log(`MP4 Video   : ${mp4Path} (${(info.sizeBytes / (1024 * 1024)).toFixed(2)} MB)`);
  console.log(`Cover PNG   : ${fs.existsSync(coverPath) ? `${coverPath} (${(fs.statSync(coverPath).size / 1024).toFixed(1)} KB)` : "not generated"}`);
  console.log(`Filmstrip   : ${fs.existsSync(filmstripPath) ? filmstripPath : "not generated"}`);
  if (info.audio) {
    console.log(`Audio MP4   : ${info.audio.lufs.toFixed(2)} LUFS | True Peak ${info.audio.tp.toFixed(2)} dBTP | LRA ${info.audio.lra.toFixed(2)} LU`);
  }
  console.log("==============================================================\n");
}
