# AudioPreviewService (`src/editor/audio/audio-preview.service.ts`)

This service manages the playback of a single audio file preview within the editor, allowing it to be heard independently of the main game audio mixer while respecting editor-specific parameters like volume and filters.

## Look here to
- How to trigger a preview for a specific audio file URI?
- Where is the logic to apply volume, pitch, and filters during playback?
- How to stop the currently playing audio preview?
- What is the mechanism for reloading audio clips if the file changes while playing?

## Not here
- The definition of `AudioFilter`, `AudioEngine`, `ClipLibrary`, or `FilterChain` are defined in `omega-game-engine`.
- The specific audio buffer loading mechanism is handled by `this.clips.get(uri)` within `ClipLibrary`.

## How it works
### Starting a Preview
1. `toggle(uri, shape, key)` is called. It first checks if the requested `key` matches the currently playing key (`this.playing()`).
2. If keys match, it returns `true` immediately.
3. If keys differ, `this.stop()` is called to halt any existing preview.
4. `this.playing.set(key)` updates the active preview key.
5. An `AudioEngine` instance is initialized or retrieved, and `this.engine.resume()` is called.
6. `this.clips.clear()` clears the clip library cache.
7. `this.clips.get(uri)` asynchronously retrieves the audio clip. If null, `this.playing.set(null)` and `false` is returned.
8. If the clip exists, `this.start(clip, shape, key)` is called.
9. `start` retrieves the audio context, creates `AudioBufferSourceNode`, `GainNode`, and `FilterChain`.
10. The `follow` function is executed immediately and then repeatedly via `setInterval(follow, FOLLOW)` to apply `shape` parameters (volume, pitch, filters) to the nodes.
11. The nodes are connected: `source` -> `volume` -> `chain.input` -> `this.engine!.getSfxBus()`.
12. `source.start()` begins playback.
13. An `onended` handler is set to call `this.stop()` after a delay accounting for the `chain.tail`.

### Stopping a Preview
1. `stop()` is called, setting `this.playing.set(null)` and clearing `this.current`.
2. If `this.current` exists, its associated `setInterval` timer is cleared.
3. The source node's `onended` handler is nulled.
4. `playing.source.stop()` halts the audio playback.
5. The volume node is disconnected, and the filter chain is disposed.

## Changing it
### Modifying the Update Frequency
1. Change the constant `FOLLOW` (currently 50) in `src/editor/audio/audio-preview.service.ts`.
2. This affects how often volume, pitch, and filters are updated during playback.

### Changing the Audio Engine Defaults
1. Modify the configuration object passed to `new AudioEngine()` inside `toggle()` in `src/editor/audio/audio-preview.service.ts`.
2. This controls the master volume and compressor settings for the preview engine.

## Contracts & pitfalls
- The `toggle` method relies on `this.playing()` being checked *after* the clip is retrieved to ensure it doesn't start playing if another request came in during the asynchronous clip loading.
- The `onended` handler uses a `setTimeout` based on `chain.tail * 1000 + 50` to ensure the final echoes are heard before stopping, which is a critical timing contract.
- The `follow` function uses `Math.min(2, Math.max(0, shape.volume ?? 1))` and similar clamping for pitch, meaning inputs outside [0, 2] or [0.05, 8] will be clamped.
- The service assumes `this.engine!.getSfxBus()` is available and correctly connected when `start` is called.

## Configuration
No configuration.
