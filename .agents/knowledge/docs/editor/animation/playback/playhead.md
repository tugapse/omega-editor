# Playhead (`editor/animation/playback/playhead.ts`)

This file manages the current time position of an animation, providing both an exact time (`at`) and a throttled time signal (`time`) for rendering updates.

## Look here to
- How to force an immediate update of the animation time across all listeners?
- What is the difference between `jump()` and `advance()` for time updates?
- How to ensure the time signal updates at a specific frequency during playback?
- Where is the constant `TOLD_EVERY` defined and what does it control?

## Not here
- The definition of the animation clip itself.
- The mechanism that calls `advance()` with the current time (`now`).

## How it works
### Jumping to a specific time
1. Call `jump(time: number)` to set the exact position (`this.position = time`).
2. Reset the throttling marker (`this.toldAt = -Infinity`).
3. Immediately update the signal to the new time (`this.told.set(time)`).

### Advancing time during playback
1. Call `advance(time: number, now: number)` to set the new exact position (`this.position = time`).
2. Check if the time elapsed since the last signal update (`now - this.toldAt`) is less than `TOLD_EVERY`. If true, exit early (no signal update).
3. If the threshold is met, update the throttling marker (`this.toldAt = now`).
4. Update the signal to the new time (`this.told.set(time)`).

## Changing it
### Adjusting the update frequency
1. Modify the constant `TOLD_EVERY` at the top of the file to change the interval (in ms) between signal updates during playback.

## Contracts & pitfalls
- `at` always represents the exact time, while `time` is a throttled representation of the time.
- `jump()` resets the throttling mechanism, ensuring the next `advance()` starts fresh.
- `advance()` relies on the `now` parameter being accurate relative to the previous call to maintain correct throttling.

## Configuration
No configuration.
