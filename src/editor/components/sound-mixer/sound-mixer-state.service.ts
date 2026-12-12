import { computed, Injectable, signal } from '@angular/core';
import {
  ClipboardNote,
  MixerProjectData,
  MixerTrack,
  PatternPresetNote,
  SnapSubdivision,
  SoundPatternPreset,
  SynthNote,
  SynthPreset,
} from '@editor/models/synth.types';
import { randomId } from 'src/app/random-id';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.sound_mixer_state');

const MAX_HISTORY = 50;
const MIN_DURATION = 0.05;

interface MixerSnapshot {
  tracks: MixerTrack[];
  sequence: SynthNote[];
}

export const PRESET_COLORS = [
  'bg-rose-500 border-rose-400',
  'bg-amber-500 border-amber-400',
  'bg-sky-500 border-sky-400',
  'bg-indigo-500 border-indigo-400',
  'bg-emerald-500 border-emerald-400',
  'bg-purple-500 border-purple-400',
  'bg-fuchsia-500 border-fuchsia-400',
  'bg-cyan-500 border-cyan-400',
];

export function createDefaultPresets(): SynthPreset[] {
  return [
    // Drums & Rhythm
    { id: 'p1', name: 'Deep Kick', category: 'drums', waveform: 'sine', frequency: 52, cutoff: 200, duration: 0.28, colorClass: PRESET_COLORS[0], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0, distortionMix: 0.2, pan: 0, chorusMix: 0, glideTime: 0 },
    { id: 'p2', name: 'White Noise Snare', category: 'drums', waveform: 'noise', frequency: 1000, cutoff: 6500, duration: 0.14, colorClass: PRESET_COLORS[1], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.25, distortionMix: 0, pan: 0, chorusMix: 0, glideTime: 0 },
    { id: 'p7', name: 'Closed Hi-Hat', category: 'drums', waveform: 'noise', frequency: 4000, cutoff: 8500, duration: 0.05, colorClass: PRESET_COLORS[1], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.05, distortionMix: 0, pan: 0.15, chorusMix: 0, glideTime: 0 },
    { id: 'p8', name: 'Open Hi-Hat', category: 'drums', waveform: 'noise', frequency: 3500, cutoff: 7000, duration: 0.24, colorClass: PRESET_COLORS[1], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.2, distortionMix: 0, pan: -0.15, chorusMix: 0, glideTime: 0 },
    { id: 'p9', name: 'Tom Drum', category: 'drums', waveform: 'sine', frequency: 125, cutoff: 500, duration: 0.22, colorClass: PRESET_COLORS[0], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0.15, distortionMix: 0.1, pan: 0, chorusMix: 0, glideTime: 0.06 },

    // Bass
    { id: 'p10', name: 'Sub Bass', category: 'bass', waveform: 'triangle', frequency: 55, cutoff: 360, duration: 0.6, colorClass: PRESET_COLORS[3], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0, distortionMix: 0.05, pan: 0, chorusMix: 0, glideTime: 0.04 },
    { id: 'p4', name: 'Acid Bass', category: 'bass', waveform: 'square', frequency: 65, cutoff: 800, duration: 0.8, colorClass: PRESET_COLORS[3], delayMix: 0, lfoRate: 0, lfoDepth: 0, reverbMix: 0, distortionMix: 0.6, pan: 0, chorusMix: 0, glideTime: 0.1 },

    // Melodic & Harmonic Synths
    { id: 'p11', name: '8-Bit Lead', category: 'synth', waveform: 'square', frequency: 523.25, cutoff: 4200, duration: 0.3, colorClass: PRESET_COLORS[2], delayMix: 0.15, lfoRate: 0, lfoDepth: 0, reverbMix: 0.15, distortionMix: 0, pan: 0, chorusMix: 0.1, glideTime: 0 },
    { id: 'p3', name: 'Pluck Synth', category: 'synth', waveform: 'sawtooth', frequency: 440, cutoff: 1500, duration: 0.2, colorClass: PRESET_COLORS[2], delayMix: 0.3, lfoRate: 0, lfoDepth: 0, reverbMix: 0.2, distortionMix: 0, pan: 0, chorusMix: 0.4, glideTime: 0 },
    { id: 'p12', name: 'Bell Chime', category: 'synth', waveform: 'sine', frequency: 880, cutoff: 6000, duration: 0.75, colorClass: PRESET_COLORS[7], delayMix: 0.25, lfoRate: 0, lfoDepth: 0, reverbMix: 0.55, distortionMix: 0, pan: 0, chorusMix: 0.35, glideTime: 0 },
    { id: 'p13', name: 'Organ Brass', category: 'synth', waveform: 'sawtooth', frequency: 329.63, cutoff: 1800, duration: 0.9, colorClass: PRESET_COLORS[5], delayMix: 0.1, lfoRate: 5, lfoDepth: 4, reverbMix: 0.45, distortionMix: 0.1, pan: 0, chorusMix: 0.4, glideTime: 0 },
    { id: 'p6', name: 'Pad Chord', category: 'synth', waveform: 'sine', frequency: 261.63, cutoff: 1000, duration: 2.0, colorClass: PRESET_COLORS[5], delayMix: 0, lfoRate: 4, lfoDepth: 8, reverbMix: 0.8, distortionMix: 0, pan: 0, chorusMix: 0.8, glideTime: 0.5 },

    // Game & UI FX
    { id: 'p14', name: 'Coin Pickup', category: 'fx', waveform: 'square', frequency: 987.77, cutoff: 6500, duration: 0.12, colorClass: PRESET_COLORS[4], delayMix: 0.2, lfoRate: 0, lfoDepth: 0, reverbMix: 0.15, distortionMix: 0, pan: 0, chorusMix: 0, glideTime: 0 },
    { id: 'p5', name: 'Laser FX', category: 'fx', waveform: 'sawtooth', frequency: 1200, cutoff: 6000, duration: 0.4, colorClass: PRESET_COLORS[4], delayMix: 0.2, lfoRate: 15, lfoDepth: 200, reverbMix: 0.5, distortionMix: 0.1, pan: 0, chorusMix: 0.5, glideTime: 0 },
    { id: 'p15', name: 'Impact Boom', category: 'fx', waveform: 'sine', frequency: 42, cutoff: 260, duration: 0.55, colorClass: PRESET_COLORS[6], delayMix: 0.1, lfoRate: 0, lfoDepth: 0, reverbMix: 0.4, distortionMix: 0.45, pan: 0, chorusMix: 0, glideTime: 0 },
  ];
}

export function createDefaultTracks(count = 5): MixerTrack[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `track-${i + 1}`,
    name: tr('track.default_name', { value1: i + 1 }),
    muted: false,
    solo: false,
    volume: 1,
  }));
}

/**
 * Component-scoped state store for the Sound Mixer:
 * tracks, presets, compound pattern presets, timeline notes, multi-selection,
 * clipboard, tempo/grid snap, and undo/redo history.
 */
@Injectable()
export class SoundMixerStateService {
  readonly bpm = signal(120);
  readonly loop = signal(false);
  readonly masterVolume = signal(0.85);
  readonly snapSubdivision = signal<SnapSubdivision>(4);
  readonly pixelsPerSecond = signal(150);

  readonly tracks = signal<MixerTrack[]>(createDefaultTracks(5));
  readonly presets = signal<SynthPreset[]>(createDefaultPresets());
  readonly patterns = signal<SoundPatternPreset[]>([]);
  readonly sequence = signal<SynthNote[]>([]);
  readonly selectedNoteIds = signal<Set<string>>(new Set());
  readonly clipboard = signal<ClipboardNote[]>([]);

  private undoStack = signal<MixerSnapshot[]>([]);
  private redoStack = signal<MixerSnapshot[]>([]);

  readonly canUndo = computed(() => this.undoStack().length > 0);
  readonly canRedo = computed(() => this.redoStack().length > 0);
  readonly selectedCount = computed(() => this.selectedNoteIds().size);
  readonly hasClipboard = computed(() => this.clipboard().length > 0);

  /** Seconds per beat at the current BPM. */
  readonly beatDuration = computed(() => 60 / this.bpm());

  /** Grid snap step in seconds (0 = free). */
  readonly snapSeconds = computed(() => {
    const sub = this.snapSubdivision();
    return sub === 0 ? 0 : this.beatDuration() / sub;
  });

  readonly totalDuration = computed(() =>
    this.sequence().reduce((max, note) => Math.max(max, note.startTime + note.duration), 0),
  );

  readonly selectedNotes = computed(() => {
    const ids = this.selectedNoteIds();
    return this.sequence().filter((n) => ids.has(n.id));
  });

  snapTime(rawTime: number): number {
    const step = this.snapSeconds();
    if (step <= 0) return Math.max(0, Math.round(rawTime * 1000) / 1000);
    return Math.max(0, Math.round(rawTime / step) * step);
  }

  snapDuration(rawDuration: number): number {
    const step = this.snapSeconds();
    if (step <= 0) return Math.max(MIN_DURATION, Math.round(rawDuration * 1000) / 1000);
    return Math.max(step, Math.round(rawDuration / step) * step);
  }

  /**
   * Changes BPM and rescales all timeline note start times & durations proportionally
   * so beats stay aligned to the grid and playback/export immediately reflect the new tempo.
   * Returns the applied time ratio (`oldBpm / newBpm`).
   */
  setBpm(rawBpm: number): number {
    if (!Number.isFinite(rawBpm)) return 1;
    const nextBpm = Math.max(40, Math.min(240, Math.round(rawBpm)));
    const prevBpm = this.bpm();
    if (nextBpm === prevBpm) return 1;

    const ratio = prevBpm / nextBpm;
    this.bpm.set(nextBpm);
    if (this.sequence().length > 0) {
      this.sequence.update((seq) =>
        seq.map((n) => ({
          ...n,
          startTime: Math.round(n.startTime * ratio * 10000) / 10000,
          duration: Math.max(MIN_DURATION, Math.round(n.duration * ratio * 10000) / 10000),
        })),
      );
    }
    return ratio;
  }

  // ---- Undo / Redo ----

  private snapshot(): MixerSnapshot {
    return {
      tracks: this.tracks().map((t) => ({ ...t })),
      sequence: this.sequence().map((n) => ({ ...n })),
    };
  }

  pushHistory(): void {
    const snap = this.snapshot();
    this.undoStack.update((stack) => {
      const next = [...stack, snap];
      return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
    });
    this.redoStack.set([]);
  }

  undo(): void {
    const stack = this.undoStack();
    if (!stack.length) return;
    const prev = stack[stack.length - 1];
    this.redoStack.update((r) => [...r, this.snapshot()]);
    this.undoStack.set(stack.slice(0, -1));
    this.tracks.set(prev.tracks);
    this.sequence.set(prev.sequence);
    this.pruneSelection();
  }

  redo(): void {
    const stack = this.redoStack();
    if (!stack.length) return;
    const next = stack[stack.length - 1];
    this.undoStack.update((u) => [...u, this.snapshot()]);
    this.redoStack.set(stack.slice(0, -1));
    this.tracks.set(next.tracks);
    this.sequence.set(next.sequence);
    this.pruneSelection();
  }

  // ---- Selection ----

  isSelected(id: string): boolean {
    return this.selectedNoteIds().has(id);
  }

  selectSingle(id: string): void {
    this.selectedNoteIds.set(new Set([id]));
  }

  toggleSelect(id: string): void {
    this.selectedNoteIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  setSelection(ids: Iterable<string>): void {
    this.selectedNoteIds.set(new Set(ids));
  }

  selectAll(): void {
    this.selectedNoteIds.set(new Set(this.sequence().map((n) => n.id)));
  }

  clearSelection(): void {
    if (this.selectedNoteIds().size > 0) this.selectedNoteIds.set(new Set());
  }

  /** Selects all notes whose time/track bounds intersect the given range. */
  selectInRange(
    startTime: number,
    endTime: number,
    startTrack: number,
    endTrack: number,
    additive = false,
  ): void {
    const t0 = Math.min(startTime, endTime);
    const t1 = Math.max(startTime, endTime);
    const r0 = Math.min(startTrack, endTrack);
    const r1 = Math.max(startTrack, endTrack);

    const next = additive ? new Set(this.selectedNoteIds()) : new Set<string>();
    for (const note of this.sequence()) {
      const noteEnd = note.startTime + note.duration;
      const overlapsTime = note.startTime < t1 && noteEnd > t0;
      const overlapsTrack = note.trackIndex >= r0 && note.trackIndex <= r1;
      if (overlapsTime && overlapsTrack) next.add(note.id);
    }
    this.selectedNoteIds.set(next);
  }

  private pruneSelection(): void {
    const valid = new Set(this.sequence().map((n) => n.id));
    this.selectedNoteIds.update((prev) => {
      const next = new Set<string>();
      for (const id of prev) {
        if (valid.has(id)) next.add(id);
      }
      return next;
    });
  }

  // ---- Notes ----

  addNoteFromPreset(preset: SynthPreset, startTime: number, trackIndex: number): SynthNote {
    this.pushHistory();
    const clampedTrack = Math.max(0, Math.min(this.tracks().length - 1, trackIndex));
    const note: SynthNote = {
      ...preset,
      id: randomId(),
      presetId: preset.id,
      startTime: Math.max(0, startTime),
      trackIndex: clampedTrack,
    };
    this.sequence.update((seq) => [...seq, note]);
    this.selectSingle(note.id);
    return note;
  }

  moveNotes(
    baseNotes: Map<string, { startTime: number; trackIndex: number }>,
    deltaTime: number,
    deltaTrack: number,
  ): void {
    if (!baseNotes.size) return;
    const maxTrack = this.tracks().length - 1;
    // Clamp group deltas so relative spacing between selected notes is preserved.
    let minStart = Infinity;
    let minTrack = Infinity;
    let maxTrackIdx = -Infinity;
    for (const base of baseNotes.values()) {
      if (base.startTime < minStart) minStart = base.startTime;
      if (base.trackIndex < minTrack) minTrack = base.trackIndex;
      if (base.trackIndex > maxTrackIdx) maxTrackIdx = base.trackIndex;
    }
    const clampedDeltaTime = Math.max(-minStart, deltaTime);
    const clampedDeltaTrack = Math.max(-minTrack, Math.min(maxTrack - maxTrackIdx, deltaTrack));

    this.sequence.update((seq) =>
      seq.map((n) => {
        const base = baseNotes.get(n.id);
        if (!base) return n;
        return {
          ...n,
          startTime: Math.max(0, this.snapTime(base.startTime + clampedDeltaTime)),
          trackIndex: Math.max(0, Math.min(maxTrack, base.trackIndex + clampedDeltaTrack)),
        };
      }),
    );
  }

  resizeNoteDuration(id: string, rawDuration: number): void {
    const duration = this.snapDuration(rawDuration);
    this.sequence.update((seq) => seq.map((n) => (n.id === id ? { ...n, duration } : n)));
  }

  updateNote(id: string, patch: Partial<SynthPreset>): void {
    this.pushHistory();
    this.sequence.update((seq) => seq.map((n) => (n.id === id ? { ...n, ...patch, id: n.id } : n)));
  }

  removeNote(id: string): void {
    this.pushHistory();
    this.sequence.update((seq) => seq.filter((n) => n.id !== id));
    this.pruneSelection();
  }

  removeSelectedNotes(): void {
    const ids = this.selectedNoteIds();
    if (!ids.size) return;
    this.pushHistory();
    this.sequence.update((seq) => seq.filter((n) => !ids.has(n.id)));
    this.selectedNoteIds.set(new Set());
  }

  clearSequence(): void {
    if (!this.sequence().length) return;
    this.pushHistory();
    this.sequence.set([]);
    this.selectedNoteIds.set(new Set());
  }

  // ---- Copy / Paste / Duplicate ----

  copySelection(): boolean {
    const selected = this.selectedNotes();
    if (!selected.length) return false;
    const minTime = Math.min(...selected.map((n) => n.startTime));
    const minTrack = Math.min(...selected.map((n) => n.trackIndex));
    const items: ClipboardNote[] = selected.map((n) => {
      const { id: _id, startTime, trackIndex, ...rest } = n;
      return {
        note: { ...rest },
        offsetTime: startTime - minTime,
        trackOffset: trackIndex - minTrack,
      };
    });
    this.clipboard.set(items);
    return true;
  }

  pasteAt(targetTime: number, targetTrack = 0): SynthNote[] {
    const items = this.clipboard();
    if (!items.length) return [];
    this.pushHistory();
    const maxOffset = Math.max(...items.map((c) => c.trackOffset));
    this.ensureTrackCount(targetTrack + maxOffset + 1);
    const created: SynthNote[] = items.map((item) => ({
      ...item.note,
      id: randomId(),
      startTime: Math.max(0, this.snapTime(targetTime + item.offsetTime)),
      trackIndex: targetTrack + item.trackOffset,
    }));
    this.sequence.update((seq) => [...seq, ...created]);
    this.setSelection(created.map((n) => n.id));
    return created;
  }

  duplicateSelection(): SynthNote[] {
    const selected = this.selectedNotes();
    if (!selected.length) return [];
    const minTime = Math.min(...selected.map((n) => n.startTime));
    const maxEnd = Math.max(...selected.map((n) => n.startTime + n.duration));
    const span = Math.max(this.snapSeconds() || 0.25, maxEnd - minTime);

    this.pushHistory();
    const created: SynthNote[] = selected.map((n) => ({
      ...n,
      id: randomId(),
      startTime: Math.max(0, this.snapTime(n.startTime + span)),
    }));
    this.sequence.update((seq) => [...seq, ...created]);
    this.setSelection(created.map((n) => n.id));
    return created;
  }

  // ---- Single Presets ----

  savePreset(draft: SynthPreset, editingPresetId: string | null): void {
    if (editingPresetId) {
      this.presets.update((list) => list.map((p) => (p.id === editingPresetId ? { ...draft, id: editingPresetId } : p)));
      this.sequence.update((seq) =>
        seq.map((n) =>
          n.presetId === editingPresetId
            ? { ...n, ...draft, id: n.id, presetId: editingPresetId, startTime: n.startTime, trackIndex: n.trackIndex }
            : n,
        ),
      );
    } else {
      this.presets.update((list) => [...list, { ...draft, id: draft.id || randomId() }]);
    }
  }

  duplicatePreset(preset: SynthPreset): SynthPreset {
    const copy: SynthPreset = { ...preset, id: randomId(), name: tr('preset.copy', { name: preset.name }) };
    this.presets.update((list) => [...list, copy]);
    return copy;
  }

  deletePreset(id: string): void {
    this.presets.update((list) => list.filter((p) => p.id !== id));
  }

  // ---- Compound Pattern Presets ----

  createPatternFromSelection(name: string): SoundPatternPreset | null {
    const selected = this.selectedNotes();
    if (!selected.length) return null;
    const minTime = Math.min(...selected.map((n) => n.startTime));
    const maxEnd = Math.max(...selected.map((n) => n.startTime + n.duration));
    const minTrack = Math.min(...selected.map((n) => n.trackIndex));

    const notes: PatternPresetNote[] = selected.map((n) => {
      const { id: _id, startTime, trackIndex, ...rest } = n;
      return {
        note: { ...rest },
        offsetTime: Math.round((startTime - minTime) * 1000) / 1000,
        trackOffset: trackIndex - minTrack,
      };
    });

    const pattern: SoundPatternPreset = {
      id: randomId(),
      name: name.trim() || tr('pattern.default_name', { length: this.patterns().length + 1 }),
      colorClass: selected[0].colorClass,
      duration: Math.max(MIN_DURATION, Math.round((maxEnd - minTime) * 1000) / 1000),
      notes,
    };
    this.patterns.update((list) => [...list, pattern]);
    return pattern;
  }

  placePattern(pattern: SoundPatternPreset, startTime: number, trackIndex: number): SynthNote[] {
    if (!pattern.notes.length) return [];
    this.pushHistory();
    const maxOffset = Math.max(...pattern.notes.map((n) => n.trackOffset));
    this.ensureTrackCount(trackIndex + maxOffset + 1);
    const created: SynthNote[] = pattern.notes.map((entry) => ({
      ...entry.note,
      id: randomId(),
      startTime: Math.max(0, this.snapTime(startTime + entry.offsetTime)),
      trackIndex: trackIndex + entry.trackOffset,
    }));
    this.sequence.update((seq) => [...seq, ...created]);
    this.setSelection(created.map((n) => n.id));
    return created;
  }

  renamePattern(id: string, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.patterns.update((list) => list.map((p) => (p.id === id ? { ...p, name: trimmed } : p)));
  }

  duplicatePattern(pattern: SoundPatternPreset): SoundPatternPreset {
    const copy: SoundPatternPreset = {
      ...pattern,
      id: randomId(),
      name: tr('pattern.copy', { name: pattern.name }),
      notes: pattern.notes.map((n) => ({ ...n, note: { ...n.note } })),
    };
    this.patterns.update((list) => [...list, copy]);
    return copy;
  }

  deletePattern(id: string): void {
    this.patterns.update((list) => list.filter((p) => p.id !== id));
  }

  // ---- Tracks ----

  addTrack(name?: string): void {
    this.pushHistory();
    const nextIdx = this.tracks().length + 1;
    this.tracks.update((list) => [
      ...list,
      { id: randomId(), name: name || tr('track.default_name_add', { nextIdx: nextIdx }), muted: false, solo: false, volume: 1 },
    ]);
  }

  private ensureTrackCount(minCount: number): void {
    const current = this.tracks().length;
    if (minCount <= current) return;
    const extra: MixerTrack[] = [];
    for (let i = current + 1; i <= minCount; i++) {
      extra.push({ id: randomId(), name: tr('track.default_name_ensure', { i: i }), muted: false, solo: false, volume: 1 });
    }
    this.tracks.update((list) => [...list, ...extra]);
  }

  removeTrack(index: number): void {
    if (this.tracks().length <= 1) return;
    this.pushHistory();
    this.tracks.update((list) => list.filter((_, i) => i !== index));
    this.sequence.update((seq) =>
      seq
        .filter((n) => n.trackIndex !== index)
        .map((n) => (n.trackIndex > index ? { ...n, trackIndex: n.trackIndex - 1 } : n)),
    );
    this.pruneSelection();
  }

  renameTrack(index: number, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, name: trimmed } : t)));
  }

  toggleMute(index: number): void {
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, muted: !t.muted } : t)));
  }

  toggleSolo(index: number): void {
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, solo: !t.solo } : t)));
  }

  setTrackVolume(index: number, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, volume: clamped } : t)));
  }

  isTrackAudible(index: number): boolean {
    const list = this.tracks();
    const track = list[index];
    if (!track) return true;
    const anySolo = list.some((t) => t.solo);
    if (anySolo) return track.solo && !track.muted;
    return !track.muted;
  }

  trackEffectiveGain(index: number): number {
    if (!this.isTrackAudible(index)) return 0;
    return this.tracks()[index]?.volume ?? 1;
  }

  // ---- Project Serialization ----

  toProjectData(): MixerProjectData {
    return {
      version: 1,
      bpm: this.bpm(),
      loop: this.loop(),
      tracks: this.tracks().map((t) => ({ ...t })),
      presets: this.presets().map((p) => ({ ...p })),
      patterns: this.patterns().map((pat) => ({
        ...pat,
        notes: pat.notes.map((n) => ({ ...n, note: { ...n.note } })),
      })),
      sequence: this.sequence().map((n) => ({ ...n })),
    };
  }

  loadProjectData(data: Partial<MixerProjectData>): void {
    this.pushHistory();
    if (typeof data.bpm === 'number' && Number.isFinite(data.bpm)) {
      this.bpm.set(Math.max(40, Math.min(240, Math.round(data.bpm))));
    }
    if (typeof data.loop === 'boolean') this.loop.set(data.loop);
    if (Array.isArray(data.tracks) && data.tracks.length) {
      this.tracks.set(data.tracks.map((t) => ({ ...t })));
    }
    if (Array.isArray(data.presets) && data.presets.length) {
      this.presets.set(data.presets.map((p) => ({ ...p })));
    }
    if (Array.isArray(data.patterns)) {
      this.patterns.set(data.patterns.map((p) => ({ ...p, notes: p.notes.map((n) => ({ ...n, note: { ...n.note } })) })));
    }
    if (Array.isArray(data.sequence)) {
      this.sequence.set(data.sequence.map((n) => ({ ...n })));
    }
    this.selectedNoteIds.set(new Set());
  }
}
