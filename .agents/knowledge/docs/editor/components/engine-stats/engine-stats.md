# EngineStatsComponent (`src/editor/components/engine-stats/engine-stats.ts`)

This component displays real-time performance metrics for the editor engine, including FPS, frame times, and scene statistics.

## Look here to
- How do I pass performance data into the `editor-engine-stats` component?
- Where is the `EngineStats` interface defined for the component inputs?
- How can I trigger the component to close itself?
- Which directive is used to make elements within this component movable?

## Not here
- The definition of `SceneStats` is in [editor/scene/scene-stats.md].
- The translation function `scoped` is defined in [i18n/i18n.md].
- The `Icon` component implementation is in [app/components/icon/icon.md].
- The `MovableDirective` logic is detailed in [editor/directives/moveable.directive.md].

## How it works
### Rendering Engine Stats
1. The component receives an `EngineStats` object via the `@Input() stats`.
2. It uses the `compactCount` function (imported as `readonly compact`) to potentially summarize the data.
3. The component renders its template (`./engine-stats.html`) using the provided stats and the localized strings (`this.tr`).
4. The component emits a `closeRequested` event when necessary (implied by the `@Output()`).

## Changing it
### Modifying the displayed metrics
1. Update the structure of the `EngineStats` interface in this file.
2. Ensure the consuming component provides data matching the new structure via the `stats` input.
3. If the change affects rendering logic, update `./engine-stats.html`.

### Changing the closing behavior
1. Modify the logic that triggers the `closeRequested` event emitter within the component's template or lifecycle hooks.

## Contracts & pitfalls
- The component relies on the input `stats` being an object conforming to the `EngineStats` interface, or `null`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external state changes must trigger change detection manually if the input `stats` reference does not change.
- The `gpuTimeMs` field in `EngineStats` can be `null` if the browser does not support timer queries.

## Configuration
No configuration.
