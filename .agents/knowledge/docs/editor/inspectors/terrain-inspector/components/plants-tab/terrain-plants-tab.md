# TerrainPlantsTab (`editor/inspectors/terrain-inspector/components/plants-tab/terrain-plants-tab.ts`)

This file defines the shell component for the Plants tab within the terrain inspector, composing several specialized sections for rendering terrain features.

## Look here to
- How do I modify the structure of the Plants tab by adding a new terrain feature section?
- Where is the main component definition for the terrain plants tab?
- How is the component configured to detect changes?

## Not here
- The specific implementation logic for rendering grass is in [./grass-section/terrain-grass-section.md](/editor/inspectors/terrain-inspector/components/plants-tab/grass-section/terrain-grass-section.md).
- The logic for rendering trees is in [./trees-section/terrain-trees-section.md](/editor/inspectors/terrain-inspector/components/plants-tab/trees-section/terrain-trees-section.md).
- The HTML template structure is defined in the associated template file.

## How it works
### Component Initialization
1. The `TerrainPlantsTab` component is instantiated, using `ChangeDetectionStrategy.Eager`.
2. It imports and renders the sub-components: `TerrainTreesSection`, `TerrainGrassSection`, `TerrainPebblesSection`, and `TerrainOutcropsSection` via its template.

## Changing it
### Adding a new terrain feature section
1. Create the new section component (e.g., `NewFeatureSection`).
2. Import `NewFeatureSection` into `terrain-plants-tab.ts`.
3. Add `NewFeatureSection` to the `imports` array in the `@Component` decorator.
4. Add the corresponding selector/component tag to `terrain-plants-tab.html`.

## Contracts & pitfalls
- The component relies on the specific structure and existence of the imported sections (`TerrainTreesSection`, `TerrainGrassSection`, etc.) being available for rendering.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes in its dependencies will trigger change detection immediately.

## Configuration
No configuration.
