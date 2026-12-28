# ParticlePreviewService (`src/editor/viewport/particles/particle-preview.service.ts`)

This service manages the real-time preview of particle effects within the editor viewport, allowing users to see effects without committing changes to the scene.

## Look here to
- How to change the particle effect being previewed when an entity is selected?
- Where is the logic for automatically restarting a non-repeating particle effect after it finishes?
- How to pause or resume all active particle previews globally?
- How to set the playback speed for the particle preview?
- How to stop all particle previews when the editor state changes?

## Not here
- The definition of a particle system behaviour: `ParticleSystemBehaviour` from `omega-game-engine`.
- The definition of a scene entity: `SceneEntity` from `omega-game-engine`.
- The logic for creating particle effects from an entity: `ParticleEffect.of(entity)`.

## How it works
### Selecting a Particle Effect
1. `select(entity)` is called, which generates the relevant particle systems using `ParticleEffect.of(entity)`.
2. It checks if the new systems are different from the current set or if the set is empty.
3. If different, `stop()` is called to clear the old preview, `playing` is set to `true`, and `this.systems` is updated.
4. `selected` is updated with the behaviour from the entity, and `start()` is called.

### Updating the Preview State
1. `update(seconds)` is called every frame.
2. It checks if `playing()` is false or if `this.systems` is empty; if so, it returns.
3. It updates `rested` based on whether any system is alive.
4. If `rested` exceeds the constant `REST` (0.8), `restart()` is called.

### Restarting the Effect
1. `restart()` resets `rested` to 0.
2. It iterates over `leaders` (systems that are not sub-emitters) and calls `restart()` on them.
3. It calls `setPlaying(true)` to ensure playback resumes.

### Stopping the Preview
1. `stop()` iterates over all current systems and sets `previewing = false`.
2. It clears `this.systems`, sets `selected` to `null`, and resets `rested` to 0.

## Changing it
### Adjusting the auto-restart threshold
1. Modify the constant `REST` at the top of the file to change the time duration before a non-repeating effect restarts.

### Modifying how leaders are determined
1. Change the logic inside the `get leaders()` getter to alter which particle systems are considered primary emitters for restart/seek operations.

## Contracts & pitfalls
- The `update(seconds)` method relies on `s.isAlive` being accurate for determining the `rested` time.
- `select()` assumes that if `systems[0] !== this.systems[0]`, a full stop and restart is necessary.
- `leaders` only includes systems where `!s.isSubEmitter`.
- The preview is non-persistent; playing it does not modify the scene state.

## Configuration
No configuration.
