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

/**
 * @interface MixerSnapshot
 * @description Represents a complete snapshot of the mixer state for undo/redo functionality.
 */
interface MixerSnapshot {
  tracks: MixerTrack[];
  sequence: SynthNote[];
}

/**
 * @constant PRESET_COLORS
 * @description An array of CSS classes used to color-code different sound preset types.
 */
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

/**
 * @function createDefaultPresets
 * @description Creates and returns a predefined array of standard sound presets for the mixer.
 * @returns {SynthPreset[]} An array of default SynthPreset objects.
 */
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

/**
 * @function createDefaultTracks
 * @description Creates a specified number of default mixer tracks.
 * @param {number} [count=5] The number of tracks to create.
 * @returns {MixerTrack[]} An array of default MixerTrack objects.
 */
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
 * @class SoundMixerStateService
 * @description Component-scoped state store for the Sound Mixer. Manages tracks, presets,
 * compound pattern presets, timeline notes, selection, clipboard, tempo/grid snap,
 * and undo/redo history.
 * @implements {Injectable}
 */
@Injectable()
export class SoundMixerStateService {
  /** @property {Signal<number>} bpm - The current Beats Per Minute. */
  readonly bpm = signal(120);
  /** @property {Signal<boolean>} loop - Whether the playback loop is active. */
  readonly loop = signal(false);
  /** @property {Signal<number>} masterVolume - The master output volume (0.0 to 1.0). */
  readonly masterVolume = signal(0.85);
  /** @property {Signal<SnapSubdivision>} snapSubdivision - The current grid snap subdivision level. */
  readonly snapSubdivision = signal<SnapSubdivision>(4);
  /** @property {Signal<number>} pixelsPerSecond - The rendering speed in pixels per second. */
  readonly pixelsPerSecond = signal(150);

  /** @property {Signal<MixerTrack[]>} tracks - The list of active mixer tracks. */
  readonly tracks = signal<MixerTrack[]>(createDefaultTracks(5));
  /** @property {Signal<SynthPreset[]>} presets - The available sound presets. */
  readonly presets = signal<SynthPreset[]>(createDefaultPresets());
  /** @property {Signal<SoundPatternPreset[]>} patterns - The library of compound pattern presets. */
  readonly patterns = signal<SoundPatternPreset[]>([]);
  /** @property {Signal<SynthNote[]>} sequence - The timeline of individual notes. */
  readonly sequence = signal<SynthNote[]>([]);
  /** @property {Signal<Set<string>>} selectedNoteIds - A set containing the IDs of currently selected notes. */
  readonly selectedNoteIds = signal<Set<string>>(new Set());
  /** @property {Signal<ClipboardNote[]>} clipboard - The contents of the clipboard for copy/paste operations. */
  readonly clipboard = signal<ClipboardNote[]>([]);

  private undoStack = signal<MixerSnapshot[]>([]);
  private redoStack = signal<MixerSnapshot[]>([]);

  /** @property {ComputedRef<boolean>} canUndo - True if there is history available to undo. */
  readonly canUndo = computed(() => this.undoStack().length > 0);
  /** @property {ComputedRef<boolean>} canRedo - True if there is history available to redo. */
  readonly canRedo = computed(() => this.redoStack().length > 0);
  /** @property {ComputedRef<number>} selectedCount - The number of notes currently selected. */
  readonly selectedCount = computed(() => this.selectedNoteIds().size);
  /** @property {ComputedRef<boolean>} hasClipboard - True if the clipboard contains data. */
  readonly hasClipboard = computed(() => this.clipboard().length > 0);

  /** @property {ComputedRef<number>} beatDuration - The duration of one beat in seconds at the current BPM. */
  readonly beatDuration = computed(() => 60 / this.bpm());

  /** @property {ComputedRef<number>} snapSeconds - The time interval (in seconds) corresponding to the current grid snap subdivision. */
  readonly snapSeconds = computed(() => {
    const sub = this.snapSubdivision();
    return sub === 0 ? 0 : this.beatDuration() / sub;
  });

  /** @property {ComputedRef<number>} totalDuration - The total time span covered by all notes in the sequence. */
  readonly totalDuration = computed(() =>
    this.sequence().reduce((max, note) => Math.max(max, note.startTime + note.duration), 0),
  );

  /** @property {ComputedRef<SynthNote[]>} selectedNotes - Returns the array of notes matching the currently selected IDs. */
  readonly selectedNotes = computed(() => {
    const ids = this.selectedNoteIds();
    return this.sequence().filter((n) => ids.has(n.id));
  });

  /**
   * @method snapTime
   * @description Snaps a raw time value to the nearest grid step defined by the current snap subdivision.
   * @param {number} rawTime The raw time value to snap.
   * @returns {number} The snapped time value.
   */
  snapTime(rawTime: number): number {
    const step = this.snapSeconds();
    if (step <= 0) return Math.max(0, Math.round(rawTime * 1000) / 1000);
    return Math.max(0, Math.round(rawTime / step) * step);
  }

  /**
   * @method snapDuration
   * @description Snaps a raw duration value to the nearest grid step defined by the current snap subdivision.
   * @param {number} rawDuration The raw duration value to snap.
   * @returns {number} The snapped duration value.
   */
  snapDuration(rawDuration: number): number {
    const step = this.snapSeconds();
    if (step <= 0) return Math.max(MIN_DURATION, Math.round(rawDuration * 1000) / 1000);
    return Math.max(step, Math.round(rawDuration / step) * step);
  }

  /**
   * @method setBpm
   * @description Changes the BPM and proportionally rescales all timeline note start times and durations
   * to maintain beat alignment with the new tempo.
   * @param {number} rawBpm The raw BPM value to set.
   * @returns {number} The time ratio applied (oldBpm / newBpm).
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

  /**
   * @method snapshot
   * @description Creates a deep copy of the current state (tracks and sequence) for history tracking.
   * @returns {MixerSnapshot} The current state snapshot.
   */
  private snapshot(): MixerSnapshot {
    return {
      tracks: this.tracks().map((t) => ({ ...t })),
      sequence: this.sequence().map((n) => ({ ...n })),
    };
  }

  /**
   * @method pushHistory
   * @description Saves the current state to the undo stack and clears the redo stack.
   */
  pushHistory(): void {
    const snap = this.snapshot();
    this.undoStack.update((stack) => {
      const next = [...stack, snap];
      return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
    });
    this.redoStack.set([]);
  }

  /**
   * @method undo
   * @description Reverts the state to the previous snapshot in the undo history.
   */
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

  /**
   * @method redo
   * @description Reapplies the state from the redo stack.
   */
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

  /**
   * @method isSelected
   * @description Checks if a specific note ID is currently selected.
   * @param {string} id The ID of the note to check.
   * @returns {boolean} True if the note is selected, false otherwise.
   */
  isSelected(id: string): boolean {
    return this.selectedNoteIds().has(id);
  }

  /**
   * @method selectSingle
   * @description Selects only the specified note ID.
   * @param {string} id The ID of the note to select.
   */
  selectSingle(id: string): void {
    this.selectedNoteIds.set(new Set([id]));
  }

  /**
   * @method toggleSelect
   * @description Adds or removes a note ID from the current selection set.
   * @param {string} id The ID of the note to toggle.
   */
  toggleSelect(id: string): void {
    this.selectedNoteIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /**
   * @method setSelection
   * @description Replaces the current selection with a new set of IDs.
   * @param {Iterable<string>} ids An iterable collection of note IDs to select.
   */
  setSelection(ids: Iterable<string>): void {
    this.selectedNoteIds.set(new Set(ids));
  }

  /**
   * @method selectAll
   * @description Selects every note currently present in the sequence.
   */
  selectAll(): void {
    this.selectedNoteIds.set(new Set(this.sequence().map((n) => n.id)));
  }

  /**
   * @method clearSelection
   * @description Clears all currently selected notes.
   */
  clearSelection(): void {
    if (this.selectedNoteIds().size > 0) this.selectedNoteIds.set(new Set());
  }

  /**
   * @method selectInRange
   * @description Selects all notes whose time and track bounds intersect the specified range.
   * @param {number} startTime The start time of the selection range.
   * @param {number} endTime The end time of the selection range.
   * @param {number} startTrack The starting track index for the selection range.
   * @param {number} endTrack The ending track index for the selection range.
   * @param {boolean} [additive=false] If true, adds to existing selection; otherwise, replaces it.
   */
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

  /**
   * @method pruneSelection
   * @description Removes any selected note IDs that no longer exist in the current sequence.
   */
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

  /**
   * @method addNoteFromPreset
   * @description Creates a new SynthNote instance based on a preset and places it at a specific time and track.
   * @param {SynthPreset} preset The preset to use for the new note.
   * @param {number} startTime The desired start time for the note.
   * @param {number} trackIndex The track index where the note should be placed.
   * @returns {SynthNote} The newly created and added note.
   */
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

  /**
   * @method moveNotes
   * @description Moves a group of selected notes by a specified time and track delta, preserving relative spacing.
   * @param {Map<string, {startTime: number; trackIndex: number}>} baseNotes A map containing the original positions of the notes being moved.
   * @param {number} deltaTime The time delta to apply to the notes.
   * @param {number} deltaTrack The track delta to apply to the notes.
   */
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

  /**
   * @method resizeNoteDuration
   * @description Changes the duration of a specific note, snapping the new duration to the grid.
   * @param {string} id The ID of the note to resize.
   * @param {number} rawDuration The raw duration value to set.
   */
  resizeNoteDuration(id: string, rawDuration: number): void {
    const duration = this.snapDuration(rawDuration);
    this.sequence.update((seq) => seq.map((n) => (n.id === id ? { ...n, duration } : n)));
  }

  /**
   * @method updateNote
   * @description Updates the parameters (patch) of a specific note, saving the change to history.
   * @param {string} id The ID of the note to update.
   * @param {Partial<SynthPreset>} patch A partial object containing the parameters to change.
   */
  updateNote(id: string, patch: Partial<SynthPreset>): void {
    this.pushHistory();
    this.sequence.update((seq) => seq.map((n) => (n.id === id ? { ...n, ...patch, id: n.id } : n)));
  }

  /**
   * @method removeNote
   * @description Removes a single note from the sequence and saves the action to history.
   * @param {string} id The ID of the note to remove.
   */
  removeNote(id: string): void {
    this.pushHistory();
    this.sequence.update((seq) => seq.filter((n) => n.id !== id));
    this.pruneSelection();
  }

  /**
   * @method removeSelectedNotes
   * @description Removes all currently selected notes from the sequence and saves the action to history.
   */
  removeSelectedNotes(): void {
    const ids = this.selectedNoteIds();
    if (!ids.size) return;
    this.pushHistory();
    this.sequence.update((seq) => seq.filter((n) => !ids.has(n.id)));
    this.selectedNoteIds.set(new Set());
  }

  /**
   * @method clearSequence
   * @description Clears all notes from the sequence, saving the action to history.
   */
  clearSequence(): void {
    if (!this.sequence().length) return;
    this.pushHistory();
    this.sequence.set([]);
    this.selectedNoteIds.set(new Set());
  }

  // ---- Copy / Paste / Duplicate ----

  /**
   * @method copySelection
   * @description Copies the currently selected notes to the clipboard, calculating offsets relative to the selection's bounding box.
   * @returns {boolean} True if notes were copied, false otherwise.
   */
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

  /**
   * @method pasteAt
   * @description Pastes the contents of the clipboard at a specified time and track index.
   * @param {number} targetTime The time at which to start pasting.
   * @param {number} [targetTrack=0] The track index where pasting should begin.
   * @returns {SynthNote[]} An array of the newly created notes.
   */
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

  /**
   * @method duplicateSelection
   * @description Duplicates all currently selected notes, placing the copies immediately after the original selection span.
   * @returns {SynthNote[]} An array of the newly created duplicate notes.
   */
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

  /**
   * @method savePreset
   * @description Saves a draft preset, either as a new preset or by updating an existing one, and updates any notes using it.
   * @param {SynthPreset} draft The preset data to save.
   * @param {string | null} editingPresetId The ID of the preset being edited, or null if new.
   */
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

  /**
   * @method duplicatePreset
   * @description Creates a copy of an existing preset, assigning it a new unique ID and a default copied name.
   * @param {SynthPreset} preset The preset to duplicate.
   * @returns {SynthPreset} The newly created duplicate preset.
   */
  duplicatePreset(preset: SynthPreset): SynthPreset {
    const copy: SynthPreset = { ...preset, id: randomId(), name: tr('preset.copy', { name: preset.name }) };
    this.presets.update((list) => [...list, copy]);
    return copy;
  }

  /**
   * @method deletePreset
   * @description Removes a preset from the available list by its ID.
   * @param {string} id The ID of the preset to delete.
   */
  deletePreset(id: string): void {
    this.presets.update((list) => list.filter((p) => p.id !== id));
  }

  // ---- Compound Pattern Presets ----

  /**
   * @method createPatternFromSelection
   * @description Converts the currently selected notes into a new compound pattern preset.
   * @param {string} name The desired name for the new pattern.
   * @returns {SoundPatternPreset | null} The created pattern, or null if no notes were selected.
   */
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

  /**
   * @method placePattern
   * @description Instantiates and places all notes from a compound pattern preset onto the timeline.
   * @param {SoundPatternPreset} pattern The pattern to place.
   * @param {number} startTime The starting time for the pattern placement.
   * @param {number} trackIndex The starting track index for the pattern placement.
   * @returns {SynthNote[]} An array of the newly created notes.
   */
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

  /**
   * @method renamePattern
   * @description Changes the name of an existing pattern preset.
   * @param {string} id The ID of the pattern to rename.
   * @param {string} name The new name for the pattern.
   */
  renamePattern(id: string, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.patterns.update((list) => list.map((p) => (p.id === id ? { ...p, name: trimmed } : p)));
  }

  /**
   * @method duplicatePattern
   * @description Creates a copy of an existing pattern preset, assigning it a new unique ID.
   * @param {SoundPatternPreset} pattern The pattern to duplicate.
   * @returns {SoundPatternPreset} The newly created duplicate pattern.
   */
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

  /**
   * @method deletePattern
   * @description Removes a pattern preset from the library by its ID.
   * @param {string} id The ID of the pattern to delete.
   */
  deletePattern(id: string): void {
    this.patterns.update((list) => list.filter((p) => p.id !== id));
  }

  // ---- Tracks ----

  /**
   * @method addTrack
   * @description Adds a new, default track to the mixer.
   * @param {string} [name] Optional name for the new track.
   */
  addTrack(name?: string): void {
    this.pushHistory();
    const nextIdx = this.tracks().length + 1;
    this.tracks.update((list) => [
      ...list,
      { id: randomId(), name: name || tr('track.default_name_add', { nextIdx: nextIdx }), muted: false, solo: false, volume: 1 },
    ]);
  }

  /**
   * @method ensureTrackCount
   * @description Ensures that the mixer has at least a specified minimum number of tracks, adding defaults if necessary.
   * @param {number} minCount The minimum required number of tracks.
   */
  private ensureTrackCount(minCount: number): void {
    const current = this.tracks().length;
    if (minCount <= current) return;
    const extra: MixerTrack[] = [];
    for (let i = current + 1; i <= minCount; i++) {
      extra.push({ id: randomId(), name: tr('track.default_name_ensure', { i: i }), muted: false, solo: false, volume: 1 });
    }
    this.tracks.update((list) => [...list, ...extra]);
  }

  /**
   * @method removeTrack
   * @description Removes a track at a specific index, re-indexing all subsequent tracks and notes.
   * @param {number} index The index of the track to remove.
   */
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

  /**
   * @method renameTrack
   * @description Renames a track at a specific index.
   * @param {number} index The index of the track to rename.
   * @param {string} name The new name for the track.
   */
  renameTrack(index: number, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, name: trimmed } : t)));
  }

  /**
   * @method toggleMute
   * @description Toggles the muted state of a track at a given index.
   * @param {number} index The index of the track to modify.
   */
  toggleMute(index: number): void {
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, muted: !t.muted } : t)));
  }

  /**
   * @method toggleSolo
   * @description Toggles the solo state of a track at a given index.
   * @param {number} index The index of the track to modify.
   */
  toggleSolo(index: number): void {
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, solo: !t.solo } : t)));
  }

  /**
   * @method setTrackVolume
   * @description Sets the volume level for a track, clamping the value between 0 and 1.
   * @param {number} index The index of the track to modify.
   * @param {number} volume The desired volume level.
   */
  setTrackVolume(index: number, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.tracks.update((list) => list.map((t, i) => (i === index ? { ...t, volume: clamped } : t)));
  }

  /**
   * @method isTrackAudible
   * @description Determines if a track is currently audible based on mute and solo states of all tracks.
   * @param {number} index The index of the track to check.
   * @returns {boolean} True if the track is audible, false otherwise.
   */
  isTrackAudible(index: number): boolean {
    const list = this.tracks();
    const track = list[index];
    if (!track) return true;
    const anySolo = list.some((t) => t.solo);
    if (anySolo) return track.solo && !track.muted;
    return !track.muted;
  }

  /**
   * @method trackEffectiveGain
   * @description Returns the effective gain of a track, which is 0 if the track is not audible.
   * @param {number} index The index of the track to check.
   * @returns {number} The effective gain (0 to 1).
   */
  trackEffectiveGain(index: number): number {
    if (!this.isTrackAudible(index)) return 0;
    return this.tracks()[index]?.volume ?? 1;
  }

  // ---- Project Serialization ----

  /**
   * @method toProjectData
   * @description Serializes the entire current state of the mixer into a MixerProjectData object for saving.
   * @returns {MixerProjectData} The complete project data structure.
   */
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

  /**
   * @method loadProjectData
   * @description Loads mixer state from provided project data, overwriting current state.
   * @param {Partial<MixerProjectData>} data The partial project data to load.
   */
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