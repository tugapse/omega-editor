# TrackValueText (`src/editor/animation/panel/animation-timeline/track-value/track-value.ts`)

This component displays the sampled text value of an `AnimationTrack` at the current time within an animation session.

## Look here to
- How to display the sampled value of an `AnimationTrack` in the timeline editor?
- Where is the current time for the animation session accessed?
- How is the text value derived from the `AnimationTrack` and `AnimationSession`?

## Not here
- The definition of `AnimationTrack` or `TrackSampler` is in `omega-game-engine`.
- The structure of the row containing this component is defined in `../track-row`.
- The overall animation session management is handled by `AnimationSession` ([../../../animation-session.service.md](/src/editor/animation/panel/animation-timeline/animation-session.service.md)).

## How it works
### Displaying Track Value
1. The component receives an `AnimationTrack` via the `track` input.
2. The `text` computed property calculates the value by calling `TrackSampler.sample` using the provided `track()` and the current time from `this.session.time()`.
3. The template renders the result of `text()`.

## Changing it
### Modifying the sampled value calculation
1. Update the logic within the `computed` property `text` in `TrackValueText`.
2. Ensure that `TrackSampler.sample` correctly handles the input types from `AnimationTrack`.
3. Verify that `this.session.time()` returns the expected time value for sampling.

## Contracts & pitfalls
- The `track` input must be provided (`input.required`).
- The component relies on `AnimationSession` providing a valid, updatable `time()` value.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates rely solely on input changes or observable emissions from injected services.

## Configuration
No configuration.
