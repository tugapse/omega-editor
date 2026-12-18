# TerrainPlantsTab (`editor/terrain/inspector/components/plants-tab/terrain-plants-tab.ts`)

This file defines the shell component for the Terrain Plants tab, which aggregates various sections like Trees, Grass, Pebbles, and Rock Outcrops for terrain editing.

## Look here to
- How do I modify the structure of the Terrain Plants tab?
- Where is the main container component for terrain plant editing located?
- How do I include or exclude specific terrain sections (e.g., `TerrainTreesSection`) in the tab?
- What is the current change detection strategy for this tab component?

## Not here
- Logic for rendering specific terrain features: Handled by `TerrainTreesSection`, `TerrainGrassSection`, `TerrainPebblesSection`, and `TerrainOutcropsSection`.
- The HTML template structure: Defined in `./terrain-plants-tab.html`.
- Styling rules: Defined in `./terrain-plants-tab.scss`.

## How it works
### Component Initialization
1. The `TerrainPlantsTab` component is instantiated using the `@Component` decorator.
2. It imports and includes `TerrainTreesSection`, `TerrainGrassSection`, `TerrainPebblesSection`, and `TerrainOutcropsSection` in its `imports` array.
3. The component uses `ChangeDetectionStrategy.Eager` for rendering.

## Changing it
### Adding a new terrain section to the Plants Tab
1. Import the new section component into `terrain-plants-tab.ts`.
2. Add the new section component to the `imports` array within the `@Component` decorator.
3. Update the corresponding template (`./terrain-plants-tab.html`) to render the new section.

## Contracts & pitfalls
- The component relies on the correct implementation and availability of all imported sections (`TerrainTreesSection`, etc.) to function as the tab shell.
- The component enforces `ChangeDetectionStrategy.Eager`, meaning changes in its dependencies will trigger change detection immediately.

## Configuration
No configuration.
