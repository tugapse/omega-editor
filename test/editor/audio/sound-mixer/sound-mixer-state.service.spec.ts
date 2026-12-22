import { SoundMixerStateService } from 'src/editor/audio/sound-mixer/sound-mixer-state.service';

/**
 * @description Test suite for SoundMixerStateService.
 * This suite verifies the core functionalities of the state management service,
 * including note addition, selection, movement, pattern creation,
 * audio state toggling (mute/solo), and BPM-related time scaling.
 */
describe('SoundMixerStateService', () => {
  let state: SoundMixerStateService;

  /**
   * @description Sets up a fresh instance of SoundMixerStateService before each test.
   */
  beforeEach(() => {
    state = new SoundMixerStateService();
  });

  /**
   * @description Tests the functionality of adding a note derived from a preset.
   * Verifies that the note inherits the correct frequency and preset ID,
   * and that the note is automatically marked as selected.
   */
  it('adds notes preserving preset frequency and selects them', () => {
    const kick = state.presets()[0];
    const note = state.addNoteFromPreset(kick, 0.5, 0);
    expect(note.frequency).toBe(kick.frequency);
    expect(note.presetId).toBe(kick.id);
    expect(state.isSelected(note.id)).toBeTrue();
  });

  /**
   * @description Tests selecting a range of notes and subsequently moving them.
   * Ensures that the movement operation correctly applies time and track index offsets
   * to all selected notes while maintaining their relative positions.
   */
  it('selects multiple notes in a marquee range and moves them preserving offsets', () => {
    const [p1, p2] = state.presets();
    const n1 = state.addNoteFromPreset(p1, 0.5, 0);
    const n2 = state.addNoteFromPreset(p2, 1.0, 2);

    state.selectInRange(0.2, 1.2, 0, 2);
    expect(state.selectedCount()).toBe(2);

    const base = new Map([
      [n1.id, { startTime: n1.startTime, trackIndex: n1.trackIndex }],
      [n2.id, { startTime: n2.startTime, trackIndex: n2.trackIndex }],
    ]);
    state.moveNotes(base, 0.5, 1);

    const updated1 = state.sequence().find((n) => n.id === n1.id)!;
    const updated2 = state.sequence().find((n) => n.id === n2.id)!;
    expect(updated1.startTime).toBeCloseTo(1.0, 3);
    expect(updated1.trackIndex).toBe(1);
    expect(updated2.startTime).toBeCloseTo(1.5, 3);
    expect(updated2.trackIndex).toBe(3);
  });

  /**
   * @description Tests the full lifecycle of copy, paste, and duplication operations,
   * including the ability to undo and redo these actions.
   */
  it('copies, pastes, and duplicates selected notes with undo/redo', () => {
    const kick = state.presets()[0];
    const n1 = state.addNoteFromPreset(kick, 0, 0);
    const n2 = state.addNoteFromPreset(kick, 0.5, 1);
    state.setSelection([n1.id, n2.id]);

    expect(state.copySelection()).toBeTrue();
    const pasted = state.pasteAt(2.0, 1);
    expect(pasted.length).toBe(2);
    expect(pasted[0].startTime).toBeCloseTo(2.0, 3);
    expect(pasted[1].startTime).toBeCloseTo(2.5, 3);
    expect(pasted[1].trackIndex).toBe(2);

    state.undo();
    expect(state.sequence().length).toBe(2);
    state.redo();
    expect(state.sequence().length).toBe(4);
  });

  /**
   * @description Tests the creation of a compound pattern from a selection of notes.
   * It verifies the structure of the resulting pattern and then tests placing that pattern,
   * ensuring track creation logic is triggered if necessary.
   */
  it('creates a compound pattern preset from selection and expands it on drop', () => {
    const [p1, p2] = state.presets();
    const n1 = state.addNoteFromPreset(p1, 1.0, 1);
    const n2 = state.addNoteFromPreset(p2, 1.5, 3);
    state.setSelection([n1.id, n2.id]);

    const pattern = state.createPatternFromSelection('Groove A');
    expect(pattern).toBeTruthy();
    expect(pattern!.notes.length).toBe(2);
    expect(pattern!.notes[0].offsetTime).toBeCloseTo(0, 3);
    expect(pattern!.notes[1].offsetTime).toBeCloseTo(0.5, 3);
    expect(pattern!.notes[1].trackOffset).toBe(2);

    // Dropping near the bottom auto-creates tracks if needed.
    const placed = state.placePattern(pattern!, 4.0, 4);
    expect(placed.length).toBe(2);
    expect(state.tracks().length).toBeGreaterThanOrEqual(7);
    expect(placed[0].startTime).toBeCloseTo(4.0, 3);
    expect(placed[1].trackIndex).toBe(6);
  });

  /**
   * @description Tests the accurate evaluation of audio visibility based on mute and solo states.
   * Confirms that toggling mute correctly silences a track, and soloing another track
   * correctly overrides the mute state for audibility checks.
   */
  it('evaluates mute and solo audibility accurately', () => {
    expect(state.isTrackAudible(0)).toBeTrue();
    state.toggleMute(0);
    expect(state.isTrackAudible(0)).toBeFalse();
    state.toggleMute(0);
    state.toggleSolo(1);
    expect(state.isTrackAudible(0)).toBeFalse();
    expect(state.isTrackAudible(1)).toBeTrue();
  });

  /**
   * @description Tests the dynamic rescaling of note timing when the BPM is changed.
   * Verifies that both start times and durations are scaled proportionally based on the BPM ratio.
   */
  it('rescales note start times and durations proportionally when BPM changes', () => {
    state.bpm.set(120);
    const kick = state.presets()[0];
    const n = state.addNoteFromPreset({ ...kick, duration: 0.5 }, 1.0, 0);

    const ratio = state.setBpm(240);
    expect(ratio).toBeCloseTo(0.5, 4);
    expect(state.bpm()).toBe(240);
    const updated = state.sequence().find((x) => x.id === n.id)!;
    expect(updated.startTime).toBeCloseTo(0.5, 4);
    expect(updated.duration).toBeCloseTo(0.25, 4);
  });
});