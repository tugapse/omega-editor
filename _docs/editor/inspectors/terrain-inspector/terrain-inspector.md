## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainInspector | /editor/inspectors/terrain-inspector/terrain-inspector.ts |

The `TerrainInspector` component serves as the primary user interface control panel for editing terrain properties within the editor. It aggregates controls for various terrain aspects, including sculpting, painting, layer management, vegetation (plants), cave generation, chunk placement, and heightmap importation. Its main responsibility is to translate user interactions on the UI into commands that modify the underlying `TerrainBehaviour` entity.

This component acts as a complex UI controller, managing the state of the terrain editor session. It interfaces heavily with the `EditorService` to broadcast changes to the viewport, and it maintains internal state via a `WeakMap` (`memory`) to persist the inspector's configuration when it is closed. It relies on various specialized modules from `omega-game-engine` for terrain generation logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainInspector` | Class | Manages the UI state and interactions for editing a `TerrainBehaviour`. |
| `setTab(tab: Tab)` | Method | Changes the active tab in the inspector panel, affecting the displayed tools. |
| `setTool(tool: TerrainTool | null)` | Method | Toggles the active tool mode within the inspector. |
| `setStep(e: Event)` | Method | Sets the step size parameter for terrain modification tools. |
| `setStamp(shape: StampShape)` | Method | Sets the shape used for stamping terrain features. |
| `setBrush(key: keyof BrushSettings, e: Event)` | Method | Updates parameters of the brush settings (e.g., radius, strength). |
| `pickLayer(i: number)` | Method | Selects a specific terrain layer for editing. |
| `swatch(kind: GroundKind)` | Method | Retrieves the cached texture URL for a given ground kind. |
| `undo()` | Method | Triggers the terrain's undo operation. |
| `redo()` | Method | Triggers the terrain's redo operation. |
| `bake()` | Method | Executes the terrain's rule baking process. |
| `clearPainting()` | Method | Clears any active painting operations on the terrain. |
| `setRelief(f: ReliefField, e: Event)` | Method | Sets a specific value within the terrain's relief settings and schedules a preview. |
| `setSeed(e: Event)` | Method | Sets the random seed used for terrain generation and schedules a preview. |
| `randomSeed()` | Method | Sets the relief seed to a new random value and schedules a preview. |
| `applyReliefPreset(id: string)` | Method | Applies a predefined relief preset to the current relief settings and schedules a preview. |
| `revertRelief()` | Method | Resets the relief settings to the values stored on the terrain entity and schedules a preview. |
| `toggleBiomes()` | Method | Toggles the visibility of biome generation, switching between active and null. |
| `setBiomeField(f: BiomeField, e: Event)` | Method | Edits a specific parameter of the current biome configuration. |
| `toggleBiomeList()` | Method | Toggles the visibility state of the biome list in the UI. |
| `toggleBiome(k: number)` | Method | Toggles the visibility of a specific biome in the detailed view. |
| `openBiome(k: number)` | Method | Forces a specific biome to be visible in the detailed view. |
| `addBiome()` | Method | Adds a new biome definition to the terrain's biome options. |
| `removeBiome(k: number)` | Method | Removes a biome definition from the terrain's biome options. |
| `editBiome(k: number, change: Partial<TerrainBiome>)` | Method | Modifies an existing biome definition. |
| `setBiomeNumber(k: number, key: 'upTo' | 'trees' | 'grass', e: Event)` | Method | Sets a numerical value for a specific biome field, normalized to a percentage. |
| `toggleBiomeLayer(k: number, layer: number)` | Method | Toggles the application of a biome's layer across the terrain. |
| `applyBiomeLooks()` | Method | Applies the current biome configuration to the terrain's relief structure without altering heights. |
| `generate()` | Method | Executes the terrain generation process based on current relief and biome settings, saving history. |
| `layerChanged(textures?: boolean)` | Method | Notifies the terrain material that its properties have changed, triggering a recompile. |
| `setLayerNumber(l: TerrainLayer, key: 'tiling' | 'normalStrength' | 'heightBlend' | 'slopeBlend' | 'noise', e: Event)` | Method | Updates a specific numerical property of a terrain layer. |
| `setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event)` | Method | Sets the min/max range values for a terrain layer's height or slope. |
| `setGround(l: TerrainLayer, e: Event)` | Method | Sets the ground type for a specific terrain layer. |
| `setName(l: TerrainLayer, e: Event)` | Method | Renames a specific terrain layer. |
| `toggleAuto(l: TerrainLayer)` | Method | Toggles the automatic configuration mode for a terrain layer. |
| `addLayer()` | Method | Adds a new, default terrain layer to the terrain material. |
| `removeLayer(i: number)` | Method | Removes a terrain layer at the specified index. |
| `moveLayer(i: number, by: -1 | 1)` | Method | Moves a terrain layer up or down in the stack. |
| `setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event)` | Method | Updates a global material property affecting all layers. |
| `toggleTriplanar()` | Method | Toggles the use of triplanar mapping for terrain textures, triggering a recompile. |
| `toggleTrees()` | Method | Adds or removes the `TerrainVegetationBehaviour` from the terrain's entity. |
| `setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event)` | Method | Sets a specific parameter for the tree vegetation behaviour. |
| `togglePebbles()` | Method | Adds or removes the `TerrainPebblesBehaviour` from the terrain's entity. |
| `setPebbles(key: 'density' | 'radius' | 'clusters' | 'maxSlope' | 'variation' | 'seed', e: Event)` | Method | Sets a specific parameter for the pebbles behaviour. |
| `setPebbleSize(end: 0 | 1, e: Event)` | Method | Sets the size parameters for the pebbles behaviour. |
| `setPebbleColor(e: Event)` | Method | Sets the color for the pebbles behaviour using a hex input. |
| `togglePebbleLayer(i: number)` | Method | Adds or removes a terrain layer from the pebbles behaviour's layer list. |
| `toggleOutcrops()` | Method | Adds or removes the `TerrainOutcropsBehaviour` from the terrain's entity. |
| `setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event)` | Method | Sets a specific parameter for the outcrops behaviour. |
| `setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event)` | Method | Sets a pair parameter (e.g., size range) for the outcrops behaviour. |
| `toggleOutcropLayer(i: number)` | Method | Adds or removes a terrain layer from the outcrops behaviour's layer list. |
| `toggleOutcropTextures()` | Method | Toggles the use of terrain textures for the outcrops behaviour. |
| `setOutcropColor(e: Event)` | Method | Sets the color for the outcrops behaviour using a hex input. |
| `toggleGrass()` | Method | Adds or removes the `TerrainGrassBehaviour` from the terrain's entity. |
| `setGrass(key: 'density' | 'radius' | 'patches', e: Event)` | Method | Sets a specific parameter for the grass behaviour. |
| `addGrassKind(preset: GrassKind)` | Method | Adds a new grass type preset to the grass behaviour. |
| `removeGrassKind(i: number)` | Method | Removes a grass type preset from the grass behaviour. |
| `setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event)` | Method | Sets a numerical parameter for a specific grass kind. |
| `setKindColor(i: number, key: 'color' | 'tipColor', e: Event)` | Method | Sets a color parameter for a specific grass kind. |
| `setKindName(i: number, e: Event)` | Method | Sets the name for a specific grass kind. |
| `setCaveMode(mode: CaveMode)` | Method | Changes the active cave creation/editing mode and resets the draft. |
| `setCaveKind(kind: CaveNodeKind)` | Method | Sets the node type for the currently selected cave node in the draft. |
| `setCaveNode(key: 'r' | 'depth', e: Event)` | Method | Sets a specific numerical property (radius or depth) of the selected cave node. |
| `setCaveRough(e: Event)` | Method | Sets the overall roughness parameter for the cave draft. |
| `setPitDepth(e: Event)` | Method | Sets the depth parameter for the cave pit tool. |
| `deleteCaveNode()` | Method | Removes the currently selected node from the cave draft. |
| `applyCave()` | Method | Finalizes the cave draft, applying it to the terrain, and resets the draft. |
| `resetDraft()` | Method | Resets the current cave draft to a new, randomized state. |
| `setBiomeBrush(k: number | null)` | Method | Sets the biome index to be painted onto new chunks, updating the chunk tool state. |
| `paintChunkBiome(cx: number, cz: number)` | Method | Applies a specific biome to a chunk at the given coordinates. |
| `hoverCell(c: { cx: number; cz: number; state: string } | null)` | Method | Updates the hover state for the chunk placement view. |
| `cellClicked(cell: { cx: number; cz: number; state: string })` | Method | Handles clicks in the chunk placement grid, either adding a chunk or painting a biome. |
| `exportPng()` | Method | Exports the terrain heightmap as a PNG image file. |
| `exportRaw()` | Method | Exports the terrain heightmap as a raw R16 binary file. |
| `loadHeightmap(e: Event)` | Method | Triggers file input to load a heightmap file asynchronously. |
| `setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event)` | Method | Updates the parameters used for heightmap processing. |
| `toggleHmSmooth()` | Method | Toggles the smoothing algorithm used when importing a heightmap. |
| `createFromHeightmap()` | Method | Rebuilds the entire terrain entity using the data from the loaded heightmap, replacing existing chunks and caves. |
| `applyHeightmap()` | Method | Applies the loaded heightmap data to the existing terrain grid, modifying heights without replacing chunks. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages several distinct editing modes (sculpt, paint, layers, caves, chunks) by controlling the `this.tool` state and publishing updates via `editorService.terrainTool`. State persistence is handled by saving the current inspector configuration into a `WeakMap` keyed by the `TerrainBehaviour` instance upon destruction (`ngOnDestroy`) and restoring it upon initialization (`ngOnInit`). Terrain generation logic is triggered by `generate()`, which calls `generateRelief` from `omega-game-engine` and applies erosion rules. Heightmap operations involve asynchronous file loading and grid rebuilding via `rebuildTerrain`.
- **Side Effects:** The component interacts heavily with external state: it mutates the `TerrainBehaviour` instance (`this.terrain`), emits events via `EditorService` (`editorService.terrainHistoryChanged`, `editorService.onSceneUpdated`), and triggers browser file downloads (`exportPng`, `exportRaw`). It also uses `requestAnimationFrame` for preview rendering.
- **Error Handling:** File loading errors during heightmap import are caught in `loadHeightmap`, setting `this.hmError` and preventing the heightmap from being set. The `confirmation.confirm` service is used to prevent destructive operations like deleting chunks or creating terrain from a heightmap without explicit user consent.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `document` (Browser APIs).
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [Icon](/src/app/components/icon/icon.md), [NgTemplateOutlet](/@angular/common/NgTemplateOutlet), [EditorService](/editor/services/editor.service.md), [ConfirmationService](/src/app/services/confirmation.service.md), [TerrainBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainGrassBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainPebblesBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainOutcropsBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainErosionBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainVegetationBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainLayer](/omega-game-engine/terrain-edit.behaviour.md), [TerrainGrassBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainPebblesBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainOutcropsBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainErosionBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainVegetationBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [omega-game-engine/omega-game-engine.d.ts] (for various types like `CaveMode`, `TerrainTool`, etc.)