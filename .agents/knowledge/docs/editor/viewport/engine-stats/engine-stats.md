# EngineStatsComponent (`src/editor/viewport/engine-stats/engine-stats.ts`)

This file defines the `EngineStats` interface and the `EngineStatsComponent`, which is responsible for displaying real-time performance statistics of the editor engine based on provided data.

## Look here to
- Where do I pass the performance data to the `editor-engine-stats` component?
- How do I programmatically request the `editor-engine-stats` panel to close?
- What is the structure of the performance data (`EngineStats`) that this component expects?
- Where is the `SceneStatistics.compact` function used or defined?

## Not here
- The definition of `SceneStats` or `SceneStatistics` is in [editor/scene/scene-statistics.md](/editor/scene/scene-statistics.md).
- The `Icon` component implementation is detailed in [app/components/icon/icon.md](/app/components/icon/icon.md).
- The `MovableDirective` logic is located in [editor/shared/directives/moveable.directive.md](/editor/shared/directives/moveable.directive.md).

## How it works
### Rendering Engine Stats
1. The `EngineStatsComponent` receives the performance data via the `@Input() stats: EngineStats | null`.
2. The component uses its internal `tr` object (scoped via `i18n/i18n.ts`) to access localized strings for display.
3. The component renders its template (`./engine-stats.html`), which utilizes the `MovableDirective` and `Icon` components.
4. When a user interaction triggers a close action, the component emits the `closeRequested` event.

## Changing it
### Modifying the displayed performance metrics
1. Update the structure of the `EngineStats` interface in this file to include new metrics.
2. Ensure the consuming code provides the new data structure via the `stats` input.
3. Update the template (`./engine-stats.html`) to display the new metric fields.

### Changing the scene count compaction logic
1. Modify the implementation of `SceneStatistics.compact` in [editor/scene/scene-statistics.md](/editor/scene/scene-statistics.md).
2. If the change affects how this component uses it, no further changes are required here, as it only calls the function reference.

## Contracts & pitfalls
- The component relies on the `stats` input being an object conforming to the `EngineStats` interface for correct rendering.
- The `compact` property exposes a reference to `SceneStatistics.compact`; ensure that the implementation of this function remains stable if its behavior is critical to the UI.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates to the displayed stats will only occur if the `stats` input object reference changes.

## Configuration
No configuration.
