/**
 * KAYAN Remotion Studio — Broadcast Audio Engine v3.0 (`scripts/build-audio.mjs`)
 * Reads `projects/<slug>/audio-config.json` and outputs a single broadcast-ready
 * unified mix at `public/projects/<slug>/master_mix.wav` (used in Remotion via
 * `<Audio src={staticFile("projects/<slug>/master_mix.wav")} volume={1} />`).
 *
 * Modes (auto-detected, 100% backward compatible):
 *  1) Broadcast Vocal Priority (when `voiceover` is present):
 *     - VO  : highpass=85, afftdn, 3kHz EQ, 3:1 compressor, loudnorm -14 LUFS
 *     - BGM : seamless acrossfade=2.2s looping + Vocal Carve EQ (lowpass 3800Hz,
 *             -6dB @ 1200Hz, -5dB @ 2800Hz) -> calibrated to -34 LUFS BEFORE ducking
 *             -> smooth sidechaincompress (attack=20ms:release=420ms:knee=4)
 *             pulling BGM cleanly under speech (ZERO loudnorm after ducking!)
 *     - SFX : calibrated via `sfxIntensity` ("subtle" | "standard" | "punchy")
 *     - MIX : amix=normalize=0:dropout_transition=0 + 4x Oversampled TP Limiter (<= -1.0 dBTP)
 *
 *  2) Music-Only Mode (when no `voiceover` is present):
 *     - Skips VO Mastering, Vocal Carve EQ, and Sidechain Ducking completely.
 *     - BGM : calibrated to -16 LUFS + optional smooth `envelopes` (scene-level music dips/lifts)
 *     - SFX : calibrated via `sfxIntensity` (default -14 LUFS)
 *     - MIX : amix=normalize=0:dropout_transition=0 + 4x Oversampled TP Limiter (<= -1.0 dBTP)
 *
 * Pre-Mix & Post-Mix Validation:
 *   - Verifies valid audio streams on all inputs before mixing.
 *   - Measures Integrated Loudness, True Peak, LRA, and clipping check on `master_mix.wav`.
 *   - Enforces True Peak <= -1.0 dBTP (exits non-zero if violated).
 *
 * Usage:
 *   node scripts/build-audio.mjs <slug-or-config-path>
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");
const SR = 48000;

const SFX_INTENSITY_OFFSET_DB = {
  subtle: -4.0,
  standard: 0.0,
  punchy: 2.0,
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

const arg = process.argv[2];
if (!arg) {
  console.error("Usage: node scripts/build-audio.mjs <slug-or-config-path>");
  process.exit(1);
}

let configPath = path.resolve(STUDIO_ROOT, arg);
let slug = path.basename(arg, ".json");
if (!fs.existsSync(configPath) || fs.statSync(configPath).isDirectory()) {
  const bySlug = path.join(STUDIO_ROOT, "projects", arg, "audio-config.json");
  if (fs.existsSync(bySlug)) {
    configPath = bySlug;
    slug = arg;
  } else if (fs.existsSync(path.join(configPath, "audio-config.json"))) {
    slug = path.basename(configPath);
    configPath = path.join(configPath, "audio-config.json");
  } else {
    console.error(`audio-config.json not found for "${arg}" (checked ${bySlug})`);
    process.exit(1);
  }
} else {
  slug = path.basename(path.dirname(configPath));
}

const projectDir = path.dirname(configPath);
const config = JSON.parse(fs.readFileSync(configPath, "utf8").replace(/^\uFEFF/, ""));
const totalDur = Number(config.duration || 10);
if (!Number.isFinite(totalDur) || totalDur <= 0) {
  console.error(`Invalid duration (${config.duration}) in ${configPath}`);
  process.exit(1);
}
const totalSamples = Math.round(totalDur * SR);
const fadeOutDur = Number(config.fadeOutSec ?? 0.6);

const sfxIntensity =
  config.sfxIntensity && Object.hasOwn(SFX_INTENSITY_OFFSET_DB, config.sfxIntensity)
    ? config.sfxIntensity
    : "standard";
const sfxOffsetDb = SFX_INTENSITY_OFFSET_DB[sfxIntensity];

const duckCfg = config.ducking || {};
const duckAttack = Math.max(5, Math.min(80, Number(duckCfg.attackMs ?? 20)));
const duckRelease = Math.max(120, Math.min(1000, Number(duckCfg.releaseMs ?? 420)));
const duckThreshold = Number(duckCfg.threshold ?? 0.015);
const duckRatio = Number(duckCfg.ratio ?? 6);

const publicAudioDir = path.join(STUDIO_ROOT, "public", "audio");
const bgmDir = path.join(publicAudioDir, "bgm");
const sfxDir = path.join(publicAudioDir, "sfx");

const outPublicDir = path.join(STUDIO_ROOT, "public", "projects", slug);
const tmpDir = path.join(projectDir, ".audio-tmp");
fs.mkdirSync(outPublicDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

const masterVoPath = path.join(tmpDir, "voiceover_master.wav");
const masterBgmPath = path.join(tmpDir, "bgm_master.wav");
const masterSfxPath = path.join(tmpDir, "sfx_master.wav");
const masterMixPath = path.join(outPublicDir, "master_mix.wav");

function validateAudioStream(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${label} audio file: ${filePath}`);
  }
  let raw;
  try {
    raw = execFileSync(ffprobe, [
      "-v", "error",
      "-show_entries", "format=duration:stream=codec_type,codec_name,sample_rate,channels",
      "-of", "json",
      filePath,
    ], { encoding: "utf8" });
  } catch (err) {
    throw new Error(`Corrupted or unreadable ${label} audio file (${filePath}): ${err.message}`);
  }
  const parsed = JSON.parse(raw);
  const aStream = (parsed.streams || []).find((s) => s.codec_type === "audio");
  const dur = parseFloat(parsed.format?.duration || "0");
  if (!aStream || !Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Invalid audio stream in ${label} (${filePath}): duration=${dur}`);
  }
  return {
    duration: dur,
    codec: aStream.codec_name || "unknown",
    sampleRate: Number(aStream.sample_rate || 0),
    channels: Number(aStream.channels || 0),
  };
}

function measureLoudness(filePath) {
  const res = spawnSync(ffmpeg, [
    "-hide_banner", "-nostats", "-i", filePath,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
    "-f", "null", "-",
  ], { encoding: "utf8" });
  const text = String(res.stderr || "") + String(res.stdout || "");
  const m = text.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]);
    return { lufs: Number(j.input_i), tp: Number(j.input_tp), lra: Number(j.input_lra) };
  } catch {
    return null;
  }
}

function measurePeakAndClipping(filePath) {
  const res = spawnSync(ffmpeg, [
    "-hide_banner", "-nostats", "-i", filePath,
    "-af", "astats=metadata=0:reset=0",
    "-f", "null", "-",
  ], { encoding: "utf8" });
  const text = String(res.stderr || "") + String(res.stdout || "");
  const peakMatches = [...text.matchAll(/Peak level dB:\s*(-?[0-9.]+|-inf)/gi)];
  const flatMatches = [...text.matchAll(/Flat factor:\s*([0-9.]+)/gi)];
  const peakDb = peakMatches.length > 0
    ? Number(peakMatches[peakMatches.length - 1][1])
    : null;
  const flatFactor = flatMatches.length > 0
    ? Number(flatMatches[flatMatches.length - 1][1])
    : 0;
  const clippingDetected =
    (Number.isFinite(peakDb) && peakDb >= -0.05) || flatFactor > 0.5;
  return { peakDb, flatFactor, clippingDetected };
}

function findAsset(dir, name) {
  if (!name) return null;
  const abs = path.isAbsolute(name) ? name : path.join(dir, name);
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return abs;
  const base = name.replace(/\.(wav|mp3)$/i, "");
  for (const ext of [".wav", ".mp3"]) {
    const cand = path.join(dir, base + ext);
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
  }
  return null;
}

function readWavStereoFloat(filePath) {
  const buf = fs.readFileSync(filePath);
  let off = 12, dataOff = 44, dataSz = buf.length - 44;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const sz = buf.readUInt32LE(off + 4);
    if (id === "data") { dataOff = off + 8; dataSz = sz; break; }
    off += 8 + sz;
  }
  const frames = Math.floor(dataSz / 4);
  const L = new Float32Array(frames);
  const R = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    L[i] = buf.readInt16LE(dataOff + i * 4) / 32768;
    R[i] = buf.readInt16LE(dataOff + i * 4 + 2) / 32768;
  }
  return [L, R];
}

function writeWavStereo(filePath, left, right) {
  const n = Math.min(left.length, right.length);
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

function decodeSfx(srcPath) {
  validateAudioStream(srcPath, `SFX(${path.basename(srcPath)})`);
  const tmpWav = path.join(tmpDir, `.sfx-${Date.now()}-${Math.floor(Math.random() * 1e6)}.wav`);
  try {
    execFileSync(ffmpeg, [
      "-y", "-v", "error", "-i", srcPath,
      "-af", `aformat=sample_fmts=fltp:sample_rates=${SR}:channel_layouts=stereo,alimiter=limit=0.88:level=false`,
      "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", tmpWav,
    ]);
    return readWavStereoFloat(tmpWav);
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

function mixInto(dstL, dstR, [srcL, srcR], startSec, gain = 1.0) {
  if (!Number.isFinite(startSec)) return;
  const idx0 = Math.round(startSec * SR);
  for (let i = 0; i < srcL.length; i++) {
    const k = idx0 + i;
    if (k >= 0 && k < dstL.length) {
      dstL[k] += srcL[i] * gain;
      dstR[k] += srcR[i] * gain;
    }
  }
}

/**
 * Applies smooth sample-accurate scene music envelopes (`gainDb` with linear
 * attack/release ramps) directly in PCM float space to avoid abrupt volume jumps.
 */
function applyMusicEnvelopes(wavPath, envelopes) {
  if (!Array.isArray(envelopes) || envelopes.length === 0) return;
  const valid = envelopes.filter(
    (e) =>
      Number.isFinite(e.startSec) &&
      Number.isFinite(e.endSec) &&
      e.endSec > e.startSec &&
      Number.isFinite(e.gainDb) &&
      Math.abs(e.gainDb) >= 0.1
  );
  if (valid.length === 0) return;

  const [L, R] = readWavStereoFloat(wavPath);
  const n = L.length;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let totalDb = 0;
    for (const env of valid) {
      const ramp = Math.max(0.05, Math.min(0.8, Number(env.rampSec ?? 0.22)));
      if (t < env.startSec - ramp || t > env.endSec + ramp) continue;
      let w = 1;
      if (t < env.startSec) {
        w = (t - (env.startSec - ramp)) / ramp;
      } else if (t > env.endSec) {
        w = 1 - (t - env.endSec) / ramp;
      }
      // Smooth cosine curve on ramp edges
      const smoothW = 0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, w)) * Math.PI);
      totalDb += env.gainDb * smoothW;
    }
    if (Math.abs(totalDb) > 0.01) {
      const lin = Math.pow(10, totalDb / 20);
      L[i] *= lin;
      R[i] *= lin;
    }
  }
  writeWavStereo(wavPath, L, R);
}

function buildPreDuckedBgm(srcPath, outPath, { targetDur, targetLufs, applyVocalCarve, fadeOut }) {
  const srcInfo = validateAudioStream(srcPath, `BGM(${path.basename(srcPath)})`);
  const srcDur = srcInfo.duration;
  const carve = applyVocalCarve
    ? ["lowpass=f=3800", "equalizer=f=1200:t=q:w=1.0:g=-6", "equalizer=f=2800:t=q:w=1.2:g=-5"]
    : [];

  const tmpLoop = path.join(tmpDir, `.bgm-loop-${Date.now()}.wav`);
  try {
    if (srcDur > 6 && targetDur > srcDur - 1.5) {
      const xfade = 2.2;
      const usable = Math.max(8, srcDur - 2.6);
      const loops = Math.ceil((targetDur + xfade) / (usable - xfade)) + 1;
      const ffInputs = [];
      const parts = [];
      for (let i = 0; i < loops; i++) {
        ffInputs.push("-i", srcPath);
        parts.push(`[${i}:a]aformat=sample_fmts=fltp:sample_rates=${SR}:channel_layouts=stereo,atrim=0:${usable.toFixed(3)},asetpts=PTS-STARTPTS[s${i}]`);
      }
      let prev = "[s0]";
      for (let i = 1; i < loops; i++) {
        const outLbl = i === loops - 1 ? "[joined]" : `[m${i}]`;
        parts.push(`${prev}[s${i}]acrossfade=d=${xfade}:c1=tri:c2=tri${outLbl}`);
        prev = outLbl;
      }
      const post = [
        ...carve,
        `atrim=0:${targetDur.toFixed(3)}`,
        "asetpts=PTS-STARTPTS",
        "afade=t=in:st=0:d=0.25",
        `afade=t=out:st=${Math.max(0.2, targetDur - fadeOut).toFixed(3)}:d=${fadeOut}`,
      ];
      parts.push(`[joined]${post.join(",")}[out]`);
      execFileSync(ffmpeg, [
        "-y", "-v", "error", ...ffInputs,
        "-filter_complex", parts.join(";"),
        "-map", "[out]",
        "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", tmpLoop,
      ]);
    } else {
      const filters = [
        `aformat=sample_fmts=fltp:sample_rates=${SR}:channel_layouts=stereo`,
        ...carve,
        "aloop=loop=-1:size=2000000000",
        `atrim=0:${targetDur.toFixed(3)}`,
        "asetpts=PTS-STARTPTS",
        "afade=t=in:st=0:d=0.25",
        `afade=t=out:st=${Math.max(0.2, targetDur - fadeOut).toFixed(3)}:d=${fadeOut}`,
      ];
      execFileSync(ffmpeg, [
        "-y", "-v", "error", "-i", srcPath,
        "-af", filters.join(","),
        "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", tmpLoop,
      ]);
    }

    // Exact linear calibration BEFORE ducking (ZERO loudnorm after ducking!)
    const st = measureLoudness(tmpLoop);
    const deltaDb = st && Number.isFinite(st.lufs) ? (targetLufs - st.lufs) : -16;
    execFileSync(ffmpeg, [
      "-y", "-v", "error", "-i", tmpLoop,
      "-af", `volume=${deltaDb.toFixed(2)}dB,alimiter=limit=0.88:level=false`,
      "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", outPath,
    ]);
  } finally {
    if (fs.existsSync(tmpLoop)) fs.unlinkSync(tmpLoop);
  }
}

// 1. Auto-detect Voiceover vs Music-Only Mode (with pre-mix stream validation)
const voSpec = config.voiceover || config.voiceoverPath || null;
const rawVoPath = voSpec ? (path.isAbsolute(voSpec) ? voSpec : path.resolve(projectDir, voSpec)) : null;
const hasVoiceover = Boolean(rawVoPath && fs.existsSync(rawVoPath));

if (voSpec && !hasVoiceover) {
  console.error(`Configured voiceover file not found: ${rawVoPath}`);
  process.exit(1);
}

if (hasVoiceover) {
  validateAudioStream(rawVoPath, "Voiceover");
  console.log(`1) Broadcast Vocal Priority Mode — Mastering VO (${path.basename(rawVoPath)}) -> -14 LUFS...`);
  const voChain = [
    `aformat=sample_fmts=fltp:sample_rates=${SR}:channel_layouts=stereo`,
    "highpass=f=85",
    "afftdn=nf=-25",
    "equalizer=f=3000:t=q:w=1.2:g=2.5",
    "acompressor=threshold=-18dB:ratio=3:attack=10:release=120",
    "loudnorm=I=-14:TP=-1.5:LRA=9",
    `atrim=0:${totalDur.toFixed(3)}`,
    `apad=whole_dur=${totalDur.toFixed(3)}`,
    "alimiter=limit=0.88:level=false",
  ].join(",");
  execFileSync(ffmpeg, [
    "-y", "-v", "error", "-i", rawVoPath,
    "-af", voChain,
    "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", masterVoPath,
  ]);
} else {
  console.log(`1) Music-Only Mode (sfxIntensity=${sfxIntensity}) — BGM -16 LUFS + SFX ${( -14 + sfxOffsetDb ).toFixed(1)} LUFS.`);
}

// 2. BGM processing
const bgmChoice = config.bgm || "bgm-dark";
const bgmPath = findAsset(bgmDir, bgmChoice);
if (!bgmPath) {
  console.error(`BGM asset "${bgmChoice}" not found in ${bgmDir}`);
  process.exit(1);
}
const bgmTargetLufs = hasVoiceover ? -34 : -16;
const tmpBgmPre = path.join(tmpDir, `.bgm-pre-${Date.now()}.wav`);

try {
  console.log(
    hasVoiceover
      ? `2) BGM (${path.basename(bgmPath)}) -> Vocal Carve EQ + -34 LUFS + smooth sidechain ducking (attack=${duckAttack}ms, release=${duckRelease}ms)...`
      : `2) BGM (${path.basename(bgmPath)}) -> Full presence -16 LUFS${config.envelopes?.length ? ` + ${config.envelopes.length} scene envelopes` : ""}...`
  );
  buildPreDuckedBgm(bgmPath, tmpBgmPre, {
    targetDur: totalDur,
    targetLufs: bgmTargetLufs,
    applyVocalCarve: hasVoiceover,
    fadeOut: fadeOutDur,
  });

  // Apply optional smooth scene-level music envelopes before ducking/mixing
  if (Array.isArray(config.envelopes) && config.envelopes.length > 0) {
    applyMusicEnvelopes(tmpBgmPre, config.envelopes);
  }

  if (hasVoiceover) {
    // Smooth FFmpeg sidechaincompress ducking — ZERO loudnorm after!
    execFileSync(ffmpeg, [
      "-y", "-v", "error",
      "-i", tmpBgmPre,
      "-i", masterVoPath,
      "-filter_complex",
      `[0:a][1:a]sidechaincompress=threshold=${duckThreshold}:ratio=${duckRatio}:attack=${duckAttack}:release=${duckRelease}:knee=4:makeup=1:mix=0.66,atrim=0:${totalDur.toFixed(3)},apad=whole_dur=${totalDur.toFixed(3)}[bgm_out]`,
      "-map", "[bgm_out]",
      "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", masterBgmPath,
    ]);
  } else {
    fs.copyFileSync(tmpBgmPre, masterBgmPath);
  }
} finally {
  if (fs.existsSync(tmpBgmPre)) fs.unlinkSync(tmpBgmPre);
}

// 3. SFX Bus calibration (intensity preset aware)
const sfxL = new Float32Array(totalSamples);
const sfxR = new Float32Array(totalSamples);
const sfxCache = new Map();
let cueCount = 0;

for (const cue of config.sfx || []) {
  const typeName = cue.type === "rise" ? "riser" : (cue.type || "pop");
  if (!sfxCache.has(typeName)) {
    const p = findAsset(sfxDir, typeName);
    if (!p) {
      console.warn(`Warning: SFX "${typeName}" not found in ${sfxDir}`);
      continue;
    }
    sfxCache.set(typeName, decodeSfx(p));
  }
  const tSec = Number(cue.t ?? cue.time ?? 0);
  mixInto(sfxL, sfxR, sfxCache.get(typeName), tSec, Number(cue.gain ?? 0.72));
  cueCount++;
}

const sfxTargetLufs = (hasVoiceover ? -22 : -14) + sfxOffsetDb;
const tmpSfxRaw = path.join(tmpDir, `.sfx-raw-${Date.now()}.wav`);
writeWavStereo(tmpSfxRaw, sfxL, sfxR);
try {
  if (cueCount > 0) {
    const rawStat = measureLoudness(tmpSfxRaw);
    const deltaDb = rawStat && Number.isFinite(rawStat.lufs) ? (sfxTargetLufs - rawStat.lufs) : -4;
    execFileSync(ffmpeg, [
      "-y", "-v", "error", "-i", tmpSfxRaw,
      "-af", `volume=${deltaDb.toFixed(2)}dB,atrim=0:${totalDur.toFixed(3)},apad=whole_dur=${totalDur.toFixed(3)},alimiter=limit=0.88:level=false`,
      "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", masterSfxPath,
    ]);
  } else {
    fs.copyFileSync(tmpSfxRaw, masterSfxPath);
  }
} finally {
  if (fs.existsSync(tmpSfxRaw)) fs.unlinkSync(tmpSfxRaw);
}

// 4. Unified Broadcast Master Mix -> public/projects/<slug>/master_mix.wav
//    amix=normalize=0:dropout_transition=0 + 4x Oversampled True Peak Limiter (<= -1.0 dBTP)
const mixInputs = [];
if (hasVoiceover) mixInputs.push("-i", masterVoPath);
mixInputs.push("-i", masterBgmPath, "-i", masterSfxPath);
const nStreams = hasVoiceover ? 3 : 2;
const refs = Array.from({ length: nStreams }, (_, i) => `[${i}:a]`).join("");
const mixGraph = `${refs}amix=inputs=${nStreams}:duration=longest:normalize=0:dropout_transition=0,atrim=0:${totalDur.toFixed(3)},apad=whole_dur=${totalDur.toFixed(3)},aresample=192000,alimiter=limit=0.83:attack=5:release=50:level=false,aresample=${SR}[mix]`;

execFileSync(ffmpeg, [
  "-y", "-v", "error", ...mixInputs,
  "-filter_complex", mixGraph,
  "-map", "[mix]",
  "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", masterMixPath,
]);

// 5. Post-Mix Broadcast Validation (stream integrity, LUFS, True Peak <= -1.0 dBTP, clipping)
const outInfo = validateAudioStream(masterMixPath, "MasterMix");
const voStat = hasVoiceover ? measureLoudness(masterVoPath) : null;
const bgmStat = measureLoudness(masterBgmPath);
const sfxStat = cueCount > 0 ? measureLoudness(masterSfxPath) : null;
const mixStat = measureLoudness(masterMixPath);
const clipStat = measurePeakAndClipping(masterMixPath);
const fmt = (s) => (s ? `${s.lufs.toFixed(1)} LUFS (TP ${s.tp.toFixed(2)} dBTP, LRA ${s.lra.toFixed(1)} LU)` : "n/a");

console.log(`3) Built unified master_mix.wav (${cueCount} SFX cues, ${outInfo.duration.toFixed(2)}s) -> ${path.relative(STUDIO_ROOT, masterMixPath)}`);
console.log(`   Levels -> VO: ${fmt(voStat)} | BGM: ${fmt(bgmStat)} | SFX: ${fmt(sfxStat)}`);
console.log(`   MASTER -> ${fmt(mixStat)} | Clipping: ${clipStat.clippingDetected ? "DETECTED" : "NONE"}`);

// Clean temporary intermediates
fs.rmSync(tmpDir, { recursive: true, force: true });

if (!mixStat || !Number.isFinite(mixStat.tp) || mixStat.tp > -1.0) {
  console.error(`ERROR: Broadcast True Peak ceiling violated! Got ${mixStat?.tp} dBTP (must be <= -1.0 dBTP).`);
  process.exit(1);
}
if (clipStat.clippingDetected) {
  console.error(`ERROR: Digital clipping detected in master_mix.wav (Peak ${clipStat.peakDb} dB, flat=${clipStat.flatFactor}).`);
  process.exit(1);
}
