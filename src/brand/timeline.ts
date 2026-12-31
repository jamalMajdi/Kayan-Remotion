import type { TransitionName } from "./tokens";
import type { CaptionCue, TimedWord } from "../components/WordByWordCaption";

export type SceneAudioProfile =
  | "vocal-priority"
  | "music-only"
  | "tension-dip"
  | "impact-hit";

export type SfxType =
  | "click"
  | "pop"
  | "whoosh"
  | "hit"
  | "success"
  | "error"
  | "riser";

export type SfxIntensityPreset = "subtle" | "standard" | "punchy";

export interface TimelineSceneInput {
  id: string;
  durationFrames: number;
  audioProfile?: SceneAudioProfile;
  /** Optional explicit music envelope gain in dB (overrides audioProfile default) */
  musicGainDb?: number;
  label?: string;
}

export interface TimelineTransitionInput {
  durationFrames: number;
  name?: TransitionName;
  /** Optional automatic SFX cue fired at transition midpoint/start */
  sfx?: SfxType | null;
  sfxGain?: number;
  /** Frame offset relative to transition start (default 0) */
  sfxOffsetFrames?: number;
}

export interface TimelineSfxCueInput {
  /** Either specify `globalFrame` OR (`sceneId` + `localFrame`) */
  sceneId?: string;
  localFrame?: number;
  globalFrame?: number;
  type: SfxType;
  gain?: number;
  label?: string;
}

export interface DefineTimelineInput {
  fps: number;
  scenes: TimelineSceneInput[];
  /** Length must be `scenes.length - 1` (accepts raw frame numbers or typed descriptors) */
  transitions?: Array<number | TimelineTransitionInput>;
  sfxCues?: TimelineSfxCueInput[];
}

export interface ResolvedTimelineScene {
  index: number;
  id: string;
  label?: string;
  durationFrames: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  audioProfile: SceneAudioProfile;
  musicGainDb: number;
}

export interface ResolvedTimelineTransition {
  index: number;
  fromSceneId: string;
  toSceneId: string;
  durationFrames: number;
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  name?: TransitionName;
}

export interface ResolvedSfxCue {
  frame: number;
  t: number;
  type: SfxType;
  gain: number;
  sceneId?: string;
  label?: string;
}

export interface SceneMusicEnvelope {
  sceneId: string;
  profile: SceneAudioProfile;
  startSec: number;
  endSec: number;
  gainDb: number;
  rampSec: number;
}

export interface ResolvedTimeline {
  fps: number;
  totalFrames: number;
  durationSec: number;
  scenes: ResolvedTimelineScene[];
  sceneById: Record<string, ResolvedTimelineScene>;
  transitions: ResolvedTimelineTransition[];
  sfxCues: ResolvedSfxCue[];
  sceneEnvelopes: SceneMusicEnvelope[];
}

const PROFILE_GAIN_DB: Record<SceneAudioProfile, number> = {
  "vocal-priority": 0,
  "music-only": 0,
  "tension-dip": -4.0,
  "impact-hit": 1.2,
};

function roundSec(frames: number, fps: number): number {
  return Number((frames / fps).toFixed(4));
}

/**
 * KAYAN v3.0 — Single-Source-of-Truth Timeline & Audio Cue Builder (Phase P5)
 *
 * Enforces the strict `@remotion/transitions` `TransitionSeries` duration invariant:
 *   `totalFrames = sum(scene.durationFrames) - sum(transition.durationFrames)`
 * guaranteeing ZERO black trailing frames and exact ±0 frame sync between TSX
 * visuals and `audio-config.json` SFX cues.
 */
export function defineTimeline(input: DefineTimelineInput): ResolvedTimeline {
  const { fps, scenes } = input;
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new Error(`defineTimeline: invalid fps "${fps}"`);
  }
  if (!scenes || scenes.length === 0) {
    throw new Error("defineTimeline: at least one scene is required");
  }

  const expectedTransitions = Math.max(0, scenes.length - 1);
  const rawTransitions = input.transitions ?? [];
  if (rawTransitions.length > expectedTransitions) {
    throw new Error(
      `defineTimeline: expected at most ${expectedTransitions} transitions for ${scenes.length} scenes, received ${rawTransitions.length}`
    );
  }

  const normalizedTransitions: TimelineTransitionInput[] = Array.from(
    { length: expectedTransitions },
    (_, i) => {
      const item = rawTransitions[i];
      if (item === undefined) return { durationFrames: 0 };
      return typeof item === "number" ? { durationFrames: item } : item;
    }
  );

  const resolvedScenes: ResolvedTimelineScene[] = [];
  const sceneById: Record<string, ResolvedTimelineScene> = {};
  const resolvedTransitions: ResolvedTimelineTransition[] = [];
  const sfxCues: ResolvedSfxCue[] = [];

  let cursor = 0;

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (!Number.isInteger(s.durationFrames) || s.durationFrames <= 0) {
      throw new Error(
        `defineTimeline: scene "${s.id}" must have a positive integer durationFrames (got ${s.durationFrames})`
      );
    }
    if (sceneById[s.id]) {
      throw new Error(`defineTimeline: duplicate scene id "${s.id}"`);
    }

    const startFrame = cursor;
    const endFrame = startFrame + s.durationFrames;
    const profile: SceneAudioProfile = s.audioProfile ?? "music-only";
    const musicGainDb =
      typeof s.musicGainDb === "number"
        ? s.musicGainDb
        : PROFILE_GAIN_DB[profile];

    const resolved: ResolvedTimelineScene = {
      index: i,
      id: s.id,
      label: s.label,
      durationFrames: s.durationFrames,
      durationSec: roundSec(s.durationFrames, fps),
      startFrame,
      endFrame,
      startSec: roundSec(startFrame, fps),
      endSec: roundSec(endFrame, fps),
      audioProfile: profile,
      musicGainDb,
    };
    resolvedScenes.push(resolved);
    sceneById[s.id] = resolved;

    if (i < expectedTransitions) {
      const tr = normalizedTransitions[i];
      const trDur = tr.durationFrames;
      if (!Number.isInteger(trDur) || trDur < 0) {
        throw new Error(
          `defineTimeline: transition #${i} durationFrames must be >= 0 (got ${trDur})`
        );
      }
      const nextScene = scenes[i + 1];
      if (trDur >= s.durationFrames || trDur >= nextScene.durationFrames) {
        throw new Error(
          `defineTimeline: transition #${i} (${trDur}f) must be shorter than adjacent scenes "${s.id}" (${s.durationFrames}f) and "${nextScene.id}" (${nextScene.durationFrames}f)`
        );
      }

      const trStart = endFrame - trDur;
      resolvedTransitions.push({
        index: i,
        fromSceneId: s.id,
        toSceneId: nextScene.id,
        durationFrames: trDur,
        startFrame: trStart,
        endFrame,
        startSec: roundSec(trStart, fps),
        endSec: roundSec(endFrame, fps),
        name: tr.name,
      });

      if (tr.sfx) {
        const cueFrame = Math.max(0, trStart + (tr.sfxOffsetFrames ?? 0));
        sfxCues.push({
          frame: cueFrame,
          t: roundSec(cueFrame, fps),
          type: tr.sfx,
          gain: tr.sfxGain ?? 0.72,
          sceneId: nextScene.id,
          label: `transition:${s.id}->${nextScene.id}`,
        });
      }

      cursor = trStart;
    } else {
      cursor = endFrame;
    }
  }

  const totalFrames = cursor;
  const durationSec = roundSec(totalFrames, fps);

  // Resolve explicit SFX cues relative to sceneId or globalFrame
  for (const cue of input.sfxCues ?? []) {
    let frame: number;
    if (typeof cue.globalFrame === "number") {
      frame = Math.round(cue.globalFrame);
    } else if (cue.sceneId) {
      const target = sceneById[cue.sceneId];
      if (!target) {
        throw new Error(
          `defineTimeline: SFX cue references unknown sceneId "${cue.sceneId}"`
        );
      }
      frame = target.startFrame + Math.round(cue.localFrame ?? 0);
    } else {
      frame = Math.round(cue.localFrame ?? 0);
    }
    const clampedFrame = Math.max(0, Math.min(totalFrames - 1, frame));
    sfxCues.push({
      frame: clampedFrame,
      t: roundSec(clampedFrame, fps),
      type: cue.type,
      gain: cue.gain ?? 0.72,
      sceneId: cue.sceneId,
      label: cue.label,
    });
  }

  sfxCues.sort((a, b) => a.frame - b.frame);

  const sceneEnvelopes: SceneMusicEnvelope[] = resolvedScenes
    .filter((s) => Math.abs(s.musicGainDb) >= 0.1)
    .map((s) => ({
      sceneId: s.id,
      profile: s.audioProfile,
      startSec: s.startSec,
      endSec: s.endSec,
      gainDb: s.musicGainDb,
      rampSec: 0.22,
    }));

  return {
    fps,
    totalFrames,
    durationSec,
    scenes: resolvedScenes,
    sceneById,
    transitions: resolvedTransitions,
    sfxCues,
    sceneEnvelopes,
  };
}

export interface AudioConfigExportOptions {
  bgm?: string;
  voiceover?: string | null;
  fadeOutSec?: number;
  sfxIntensity?: SfxIntensityPreset;
  ducking?: {
    attackMs?: number;
    releaseMs?: number;
    threshold?: number;
    ratio?: number;
  };
  includeSceneEnvelopes?: boolean;
}

export interface AudioConfigPayload {
  duration: number;
  fps: number;
  bgm: string;
  voiceover: string | null;
  fadeOutSec: number;
  sfxIntensity: SfxIntensityPreset;
  ducking?: {
    attackMs?: number;
    releaseMs?: number;
    threshold?: number;
    ratio?: number;
  };
  envelopes?: Array<{
    startSec: number;
    endSec: number;
    gainDb: number;
    rampSec?: number;
    profile?: SceneAudioProfile;
  }>;
  sfx: Array<{
    t: number;
    frame: number;
    type: SfxType;
    gain: number;
    label?: string;
  }>;
}

/**
 * Serializes a `ResolvedTimeline` into a `projects/<slug>/audio-config.json`-compatible
 * object so Remotion scenes and `scripts/build-audio.mjs` share one exact timing truth.
 */
export function toAudioConfig(
  timeline: ResolvedTimeline,
  options: AudioConfigExportOptions = {}
): AudioConfigPayload {
  const payload: AudioConfigPayload = {
    duration: Number(timeline.durationSec.toFixed(3)),
    fps: timeline.fps,
    bgm: options.bgm ?? "bgm-fast",
    voiceover: options.voiceover ?? null,
    fadeOutSec: options.fadeOutSec ?? 0.6,
    sfxIntensity: options.sfxIntensity ?? "standard",
    sfx: timeline.sfxCues.map((c) => ({
      t: Number(c.t.toFixed(4)),
      frame: c.frame,
      type: c.type,
      gain: Number(c.gain.toFixed(2)),
      ...(c.label ? { label: c.label } : {}),
    })),
  };

  if (options.ducking) {
    payload.ducking = options.ducking;
  }

  if (
    (options.includeSceneEnvelopes ?? true) &&
    timeline.sceneEnvelopes.length > 0
  ) {
    payload.envelopes = timeline.sceneEnvelopes.map((e) => ({
      startSec: Number(e.startSec.toFixed(3)),
      endSec: Number(e.endSec.toFixed(3)),
      gainDb: e.gainDb,
      rampSec: e.rampSec,
      profile: e.profile,
    }));
  }

  return payload;
}

/* ============================================================================
 * Whisper / Word-Level Timestamp -> WordByWordCaption Aligner (Zero Overlap)
 * ========================================================================== */

export interface WhisperWordInput {
  word: string;
  start?: number;
  end?: number;
  startSec?: number;
  endSec?: number;
}

export interface AlignCaptionsOptions {
  /** Target minimum words per capsule before punctuation breaks (default 3) */
  minWords?: number;
  /** Maximum words per capsule per KAYAN 3-5 word readability rule (default 5) */
  maxWords?: number;
  /** Silence gap in seconds that triggers a clean capsule break (default 0.42s) */
  maxPauseGapSec?: number;
  /** Optional Arabic/English keywords to auto-highlight across capsules */
  highlightKeywords?: string[];
}

function normalizeToken(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[.,،؛؟!?:;"'()[\]{}…\-–—]/g, "")
    .trim()
    .toLowerCase();
}

function endsWithBreakPunctuation(word: string): boolean {
  return /[.,،؛؟!…:]$/.test(word.trim());
}

/**
 * Converts standard Whisper-style word-level timestamp JSON (`{ word, start, end }[]`)
 * into `WordByWordCaption`-ready Arabic/English `CaptionCue[]` segments:
 * - Strictly 3–5 words per capsule (configurable)
 * - Breaks naturally on Arabic/English punctuation or speech pauses
 * - Guarantees ZERO temporal overlap between consecutive capsules
 */
export function alignCaptionsFromWords(
  rawWords: WhisperWordInput[],
  options: AlignCaptionsOptions = {}
): CaptionCue[] {
  const minWords = Math.max(1, options.minWords ?? 3);
  const maxWords = Math.max(minWords, options.maxWords ?? 5);
  const maxPauseGapSec = options.maxPauseGapSec ?? 0.42;
  const keywordSet = new Set(
    (options.highlightKeywords ?? []).map(normalizeToken).filter(Boolean)
  );

  const words: TimedWord[] = rawWords
    .map((w) => {
      const startSec = Number(w.startSec ?? w.start ?? 0);
      const endSec = Number(w.endSec ?? w.end ?? startSec + 0.2);
      return {
        word: String(w.word ?? "").trim(),
        startSec: Number(Math.max(0, startSec).toFixed(3)),
        endSec: Number(Math.max(startSec + 0.04, endSec).toFixed(3)),
      };
    })
    .filter((w) => w.word.length > 0)
    .sort((a, b) => a.startSec - b.startSec);

  if (words.length === 0) return [];

  const groups: TimedWord[][] = [];
  let current: TimedWord[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = current[current.length - 1];
    const gap = prev ? w.startSec - prev.endSec : 0;

    if (
      current.length > 0 &&
      (current.length >= maxWords ||
        gap >= maxPauseGapSec ||
        (current.length >= minWords && endsWithBreakPunctuation(prev.word)))
    ) {
      groups.push(current);
      current = [];
    }
    current.push(w);
  }
  if (current.length > 0) {
    // Avoid lonely 1-word trailing orphan when previous group can safely absorb it
    if (
      current.length === 1 &&
      groups.length > 0 &&
      groups[groups.length - 1].length < maxWords
    ) {
      groups[groups.length - 1].push(current[0]);
    } else {
      groups.push(current);
    }
  }

  const cues: CaptionCue[] = [];
  for (let g = 0; g < groups.length; g++) {
    const grp = groups[g];
    let startSec = grp[0].startSec;
    let endSec = grp[grp.length - 1].endSec;

    // Enforce strict zero overlap with previous capsule
    if (g > 0 && startSec < cues[g - 1].endSec) {
      startSec = cues[g - 1].endSec;
      if (endSec <= startSec) endSec = Number((startSec + 0.12).toFixed(3));
    }

    const clampedWords: TimedWord[] = grp.map((w, idx) => {
      const ws = Math.max(startSec, w.startSec);
      const nextWs =
        idx + 1 < grp.length ? Math.max(ws + 0.03, grp[idx + 1].startSec) : endSec;
      const we = Math.min(endSec, Math.max(ws + 0.03, Math.min(w.endSec, nextWs)));
      return {
        word: w.word,
        startSec: Number(ws.toFixed(3)),
        endSec: Number(we.toFixed(3)),
      };
    });

    const matchedKeywords = clampedWords
      .map((w) => w.word)
      .filter((w) => keywordSet.has(normalizeToken(w)));

    cues.push({
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
      text: clampedWords.map((w) => w.word).join(" "),
      highlight:
        matchedKeywords.length > 0 ? matchedKeywords.join(" ") : undefined,
      words: clampedWords,
    });
  }

  return cues;
}
