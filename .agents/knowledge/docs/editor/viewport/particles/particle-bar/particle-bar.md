# ParticleBar (`src/editor/viewport/particles/particle-bar/particle-bar.ts`)

This component manages the UI controls for playing, seeking, and configuring particle effects within the viewport, synchronizing its state with the `ParticlePreviewService`.

## Look here to
- How to trigger the particle effect playback using the UI controls?
- Where is the logic to update the slider's maximum value based on particle system properties?
- How to handle the continuous updating of the time display during playback?
- What controls the particle count displayed in the bar?

## Not here
- The definition of particle effect properties (e.g., `playTime`, `duration`, `maxParticles`): these are managed by the data accessed via `ParticlePreviewService`.
- The internationalization strings used for status messages: these are sourced from `i18n/i18n.ts` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initializing the update loop
1. The `ParticleBar` constructor runs, injecting `NgZone` and `DestroyRef`.
2. `afterNextRender` schedules a function to run outside Angular's zone.
3. `setInterval` is set up to call `this.show()` every `PACE` (100ms).
4. `this.show()` is called immediately upon initialization.
5. `destroyed.onDestroy` ensures the `setInterval` is cleared when the component is destroyed.

### Updating the UI state (`show`)
1. `this.show()` retrieves the currently selected particle system via `this.preview.selected()`. If none is selected, it exits.
2. It calculates the maximum slider value by taking the maximum of the system's `playTime` and 0, or the system's `duration` plus the system's `start.life.value` if looping is false.
3. If the component is not currently dragging, the slider's value is set to the system's `playTime`.
4. The time display (`this.time()`) is updated to show the current slider value (or `playTime` if not dragging), formatted to one decimal place.
5. The particle count display (`this.count()`) is updated using the translation function `tr` with the current count and maximum particles from `this.preview`.

## Changing it
### Adjusting the update frequency
1. Change the constant `PACE` to modify how often `this.show()` is called.
2. If changing `PACE`, ensure the `setInterval` setup in the constructor correctly reflects the new timing.

### Modifying how the slider maximum is calculated
1. Locate the calculation within `this.show()`: `slider.max = String(system.duration + life);`.
2. Adjust the logic determining `life` (which depends on `system.loop`) or the base values (`system.duration`, `system.start.life.value`) to change the maximum range displayed on the slider.

## Contracts & pitfalls
- The component relies on `ParticlePreviewService` providing a valid `selected()` system object; if this is null, the UI updates cease.
- The component assumes the HTML elements referenced by `viewChild` ('slider', 'time', 'count') exist and are correctly typed.
- The `show()` method calculates the slider's `max` based on `system.duration + life` when `system.loop` is false; this calculation must be consistent with how the particle system defines its end state.
- The time display uses `toFixed(1)` regardless of the underlying precision of the slider value.

## Configuration
No configuration.
