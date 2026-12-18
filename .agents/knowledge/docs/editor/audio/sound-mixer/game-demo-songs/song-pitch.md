# SongPitch (`editor/audio/sound-mixer/game-demo-songs/song-pitch.ts`)

This file defines mappings for musical notes to MIDI offsets and provides a static method to convert scientific pitch notation strings into their corresponding frequency in Hertz (Hz).

## Look here to
- How do I convert a pitch string like "C5" into its frequency in Hz?
- Where is the mapping between note names (C, F#, etc.) and their MIDI offset values stored?
- How can I change the default frequency returned if an invalid pitch string is provided?

## Not here
- Logic for playing or mixing audio: This file only calculates the target frequency.
- MIDI number calculation details: The `SongPitch.hz` method uses a specific formula based on MIDI standards.

## How it works
### Converting Pitch to Hz
1. The `SongPitch.hz(pitch: string)` method attempts to match the input `pitch` string against the regex `^([A-G][#b]?)(-?\d)$`.
2. If the regex fails to match, the function immediately returns `440`.
3. If a match occurs, the MIDI note number is calculated using the formula: `(Number(m[2]) + 1) * 12 + NOTE_OFFSETS[m[1]]`.
4. The final frequency in Hz is calculated using the standard formula: `Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100`.

## Changing it
### Adjusting the default frequency for invalid pitches
1. Modify the return value in the `if (!m) return 440;` check within `SongPitch.hz`.
2. Ensure this change is reflected in any consuming code that relies on the default frequency.

### Modifying note-to-offset mapping
1. Update the `NOTE_OFFSETS` constant by adding or changing entries for note names (e.g., changing `C` offset).
2. Verify that any consuming code correctly interprets the new offset values.

## Contracts & pitfalls
- The `SongPitch.hz` method assumes the standard tuning where A4 is 440 Hz (implied by the formula using 69).
- If the regex `^([A-G][#b]?)(-?\d)$` does not match, the function strictly returns `440` regardless of the input format.
- The calculation rounds the final frequency to two decimal places.

## Configuration
No configuration.
