/**
 * KAYAN Remotion Studio — Voiceover Analyzer (`scripts/probe-voiceover.mjs`)
 * Analyzes any voiceover (.wav, .mp3, .ogg, .m4a) via FFmpeg (ffprobe + silencedetect)
 * and outputs `voiceover_analysis.json` with exact duration, speech segments, pauses,
 * beat timestamps, and caption skeleton.
 *
 * Usage:
 *   node scripts/probe-voiceover.mjs <audioFile> [--slug <slug>] [--noise -34dB] [--min-silence 0.25] [--out <path>]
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

const args = process.argv.slice(2);
const audioArg = args.find((a) => !a.startsWith("--"));
if (!audioArg) {
  console.error("Usage: node scripts/probe-voiceover.mjs <audioFile> [--slug <slug>] [--noise -34dB] [--min-silence 0.25] [--out <file.json>]");
  process.exit(1);
}

function getFlag(name, fallback = null) {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
}

const audioPath = path.resolve(STUDIO_ROOT, audioArg);
if (!fs.existsSync(audioPath)) {
  console.error("Audio file not found:", audioPath);
  process.exit(1);
}

const slug = getFlag("--slug");
const noiseDb = getFlag("--noise", "-34dB");
const minSilence = Number(getFlag("--min-silence", "0.25"));
const explicitOut = getFlag("--out");
const outPath = explicitOut
  ? path.resolve(STUDIO_ROOT, explicitOut)
  : slug
    ? path.join(STUDIO_ROOT, "projects", slug, "voiceover_analysis.json")
    : path.join(path.dirname(audioPath), "voiceover_analysis.json");

// 1. Probe metadata via ffprobe
const probeRaw = execFileSync(ffprobe, [
  "-v", "error",
  "-show_entries", "format=duration,size,format_name:stream=codec_name,codec_type,sample_rate,channels",
  "-of", "json",
  audioPath,
], { encoding: "utf8" });

const probeJson = JSON.parse(probeRaw);
const stream = (probeJson.streams || []).find((s) => s.codec_type === "audio") || probeJson.streams?.[0] || {};
const duration = Number(Number(probeJson.format?.duration || 0).toFixed(3));

if (!duration || duration <= 0) {
  console.error("Invalid or empty audio file:", audioPath);
  process.exit(1);
}

// 2. Detect pauses & active speech segments via ffmpeg silencedetect
const sd = spawnSync(ffmpeg, [
  "-i", audioPath,
  "-af", `highpass=f=80,silencedetect=noise=${noiseDb}:d=${minSilence}`,
  "-f", "null", "-",
], { encoding: "utf8" });

const stderr = sd.stderr || "";
const silences = [];
let pendingStart = null;

for (const line of stderr.split(/\r?\n/)) {
  const ms = line.match(/silence_start:\s*([0-9.]+)/);
  if (ms) {
    pendingStart = Number(ms[1]);
    continue;
  }
  const me = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
  if (me) {
    const end = Number(me[1]);
    const dur = Number(me[2]);
    const start = pendingStart !== null ? pendingStart : Math.max(0, end - dur);
    silences.push({
      start: Number(start.toFixed(3)),
      end: Number(end.toFixed(3)),
      duration: Number(dur.toFixed(3)),
    });
    pendingStart = null;
  }
}
if (pendingStart !== null && pendingStart < duration) {
  silences.push({
    start: Number(pendingStart.toFixed(3)),
    end: duration,
    duration: Number((duration - pendingStart).toFixed(3)),
  });
}

// Invert silences into speech segments
const segments = [];
let cursor = 0;
for (const sil of silences) {
  if (sil.start - cursor >= 0.12) {
    segments.push({
      index: segments.length + 1,
      start: Number(cursor.toFixed(3)),
      end: Number(sil.start.toFixed(3)),
      duration: Number((sil.start - cursor).toFixed(3)),
      mid: Number(((cursor + sil.start) * 0.5).toFixed(3)),
    });
  }
  cursor = Math.max(cursor, sil.end);
}
if (duration - cursor >= 0.12) {
  segments.push({
    index: segments.length + 1,
    start: Number(cursor.toFixed(3)),
    end: duration,
    duration: Number((duration - cursor).toFixed(3)),
    mid: Number(((cursor + duration) * 0.5).toFixed(3)),
  });
}

const lastSpeechEnd = segments.length > 0 ? segments[segments.length - 1].end : duration;
// Production Lock Trailing Silence Cap: 0.8s - 1.0s after last spoken word
const recommendedVideoDuration = Number((lastSpeechEnd + 0.9).toFixed(2));

const result = {
  file: audioPath,
  format: probeJson.format?.format_name || path.extname(audioPath).slice(1),
  codec: stream.codec_name || "unknown",
  sampleRate: Number(stream.sample_rate || 0),
  channels: Number(stream.channels || 0),
  duration,
  lastSpeechEnd,
  recommendedVideoDuration,
  silenceThreshold: noiseDb,
  minSilenceSeconds: minSilence,
  silenceCount: silences.length,
  segmentCount: segments.length,
  beatTimestamps: segments.map((s) => s.start),
  segments,
  silences,
  captionsSkeleton: segments.map((s) => ({
    startSec: s.start,
    endSec: s.end,
    text: `[جملة ${s.index}]`,
    highlight: "",
  })),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(result, null, 2), "utf8");
console.log(`Saved voiceover analysis (${segments.length} segments, ${duration}s) -> ${outPath}`);
