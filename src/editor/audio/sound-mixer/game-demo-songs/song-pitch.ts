/**
 * Maps musical note names to their corresponding MIDI offset values.
 * @type {Record<string, number>}
 */
export const NOTE_OFFSETS: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

/** Pitches by their names. */
export class SongPitch {
  /**
   * Converts scientific pitch notation (e.g. "C5", "F#4") into Hz.
   * @param {string} pitch - The pitch in scientific notation (e.g., "C5").
   * @returns {number} The frequency in Hz, defaulting to 440 if the format is invalid.
   */
  static hz(pitch: string): number {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(pitch);
    if (!m) return 440;
    const midi = (Number(m[2]) + 1) * 12 + NOTE_OFFSETS[m[1]];
    return Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100;
  }
}
