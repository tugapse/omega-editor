# EngineStatsComponent (`editor/viewport/engine-stats/engine-stats.ts`)

This component displays real-time performance statistics of the editor engine, receiving data via an input and emitting a close event.

## Look here to
- How do I display the FPS and frame time data?
- Where is the `EngineStats` interface defined for performance metrics?
- How can I trigger the statistics panel to close?
- Where is the logic to compact the scene count located?

## Not here
- The definition of the `EngineStats` structure itself is in this file, but its usage context might be elsewhere.
- The implementation of scene counting logic is in [editor/scene/scene-statistics.ts](/editor/scene/scene-statistics.md).
- The `MovableDirective` implementation details are in [editor/shared/directives/moveable.directive.md](/editor/shared/directives/moveable.directive.md).
- The translation functions are provided by [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Displaying Engine Stats
1. The `EngineStatsComponent` receives the `stats` object via the `@Input() stats`.
2. It uses the `drawnLabel(kind: string)` method to translate engine draw kinds using the scoped translation object `tr`.
3. The component renders its template (`./engine-stats.html`) using the provided data and directives.
4. When the user requests closure, the `closeRequested` `@Output()` event is emitted.

### Compacting Scene Count
1. The component exposes a public read-only property `compact` which is a reference to `SceneStatistics.compact`.
2. This reference allows external code to call the scene compaction logic.

## Changing it
### Adjusting the displayed performance metrics
1. Modify the template (`./engine-stats.html`) to display new fields from the `EngineStats` interface (e.g., `gpuTimeMs`).
2. Ensure the input binding (`@Input() stats`) correctly passes the new data structure.

### Changing the scene count compaction logic
1. The logic itself resides in [editor/scene/scene-statistics.ts](/editor/scene/scene-statistics.md).
2. If the component needs to call this logic, ensure it uses the exposed `compact` property.

## Contracts & pitfalls
- The component relies on the input `stats` object conforming strictly to the `EngineStats` interface.
- The `drawnLabel` method falls back to using the raw `kind` string if no translation is found in `DRAWN_LABELS`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates must be driven by changes to the `@Input() stats`.

## Configuration
No configuration.
