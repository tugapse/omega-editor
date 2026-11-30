## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TerrainInspector** | [editor/inspectors/terrain-inspector/terrain-inspector.ts](/editor/inspectors/terrain-inspector/terrain-inspector.ts) |

This component serves as the primary UI inspector panel for managing and viewing the properties of a `TerrainBehaviour` instance. Its core responsibility is to expose a comprehensive set of controls—including sculpt tools, layer editing, biome generation settings, cave carving, and heightmap manipulation—allowing users to interactively modify the terrain data model. It maintains state persistence for the inspector's settings across component lifecycle events.

Architecturally, `TerrainInspector` functions as a specialized controller/view component within the editor UI. It consumes the `TerrainBehaviour` via an `@Input()` and communicates user intent to the underlying terrain logic via the `EditorService`. It manages complex state transitions, such as switching between different editing modes (e.g., 'sculpt', 'paint', 'layers'), and utilizes internal state management (`memory` WeakMap) to preserve user configuration when the panel is closed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainInspector` | Class | Manages the UI and state for terrain editing. |
| `setTab(tab: Tab)` | Method | Changes the active editing tab in the inspector panel. |
| `setTool(tool: TerrainTool | null)` | Method | Sets or clears the active editing tool for the viewport. |
| `setStep(e: Event)` | Method | Sets the step size parameter for terrain operations. |
| `setStamp(shape: StampShape)` | Method | Sets the shape used for stamping operations. |
| `setBrush(key: keyof BrushSettings, e: Event)` | Method | Updates parameters of the brush settings object. |
| `pickLayer(i: number)` | Method | Selects a specific terrain layer for editing. |
| `swatch(kind: GroundKind)` | Method | Retrieves the URL for a cached texture swatch corresponding to a ground kind. |
| `undo()` | Method | Triggers the terrain's undo operation. |
| `redo()` | Method | Triggers the terrain's redo operation. |
| `bake()` | Method | Executes the terrain's rule baking process. |
| `clearPainting()` | Method | Clears any active painting operations on the terrain. |
| `setRelief(f: ReliefField, e: Event)` | Method | Updates a specific relief setting value, triggering a preview update. |
| `setSeed(e: Event)` | Method | Sets the random seed for relief generation, triggering a preview update. |
| `randomSeed()` | Method | Sets the relief seed to a new random value, triggering a preview update. |
| `applyReliefPreset(id: string)` | Method | Applies a predefined relief preset to the current settings. |
| `revertRelief()` | Method | Resets the relief settings back to the values stored on the terrain. |
| `toggleBiomes()` | Method | Toggles the visibility and initialization of biome settings. |
| `setBiomeField(f: BiomeField, e: Event)` | Method | Updates a specific biome field value. |
| `addBiome()` | Method | Adds a new biome definition to the terrain's biome options. |
| `removeBiome(k: number)` | Method | Removes a biome definition by its index. |
| `editBiome(k: number, change: Partial<TerrainBiome>)` | Method | Modifies an existing biome definition. |
| `setBiomeNumber(k: number, key: 'upTo' | 'trees' | 'grass', e: Event)` | Method | Sets a specific numerical parameter for a biome. |
| `toggleBiomeLayer(k: number, layer: number)` | Method | Toggles the application of a biome layer at a specific terrain layer. |
| `applyBiomeLooks()` | Method | Applies the current biome settings to the terrain's relief structure. |
| `generate()` | Method | Executes the terrain generation process using current relief and biome settings. |
| `setLayerNumber(l: TerrainLayer, key: 'tiling' | 'normalStrength' | 'heightBlend' | 'slopeBlend' | 'noise', e: Event)` | Method | Updates a specific property of a terrain layer. |
| `setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event)` | Method | Sets the min/max range values for a terrain layer's height or slope. |
| `setGround(l: TerrainLayer, e: Event)` | Method | Changes the ground kind assigned to a terrain layer. |
| `setName(l: TerrainLayer, e: Event)` | Method | Renames a terrain layer. |
| `toggleAuto(l: TerrainLayer)` | Method | Toggles the automatic calculation mode for a terrain layer. |
| `addLayer()` | Method | Adds a new, default terrain layer to the terrain material. |
| `removeLayer(i: number)` | Method | Removes a terrain layer by index. |
| `moveLayer(i: number, by: -1 | 1)` | Method | Moves a terrain layer up or down in the stack. |
| `setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event)` | Method | Updates a material property that affects blending. |
| `toggleTriplanar()` | Method | Toggles the triplanar mapping setting on the terrain material. |
| `toggleTrees()` | Method | Adds or removes the `TerrainVegetationBehaviour` from the terrain's parent entity. |
| `setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event)` | Method | Updates a specific parameter of the tree vegetation behaviour. |
| `togglePebbles()` | Method | Adds or removes the `TerrainPebblesBehaviour` from the terrain's parent entity. |
| `setPebbles(key: 'density' | 'radius' | 'clusters' | 'maxSlope' | 'variation' | 'seed', e: Event)` | Method | Updates a specific parameter of the pebbles behaviour. |
| `setPebbleSize(end: 0 | 1, e: Event)` | Method | Sets the size parameters for the pebbles behaviour. |
| `setPebbleColor(e: Event)` | Method | Sets the color for the pebbles behaviour. |
| `togglePebbleLayer(i: number)` | Method | Adds or removes a terrain layer from the pebbles behaviour's active layers. |
| `toggleErosion()` | Method | Adds or removes the `TerrainErosionBehaviour` from the terrain's parent entity. |
| `setErosion(key: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed', e: Event)` | Method | Updates a specific erosion rule parameter. |
| `setErosionBand(key: 'slope' | 'heights', end: 0 | 1, e: Event)` | Method | Sets the min/max values for an erosion band. |
| `erosionHeightLabel(v: number)` | Method | Formats a height value into a human-readable label for erosion rules. |
| `toggleErosionList(key: 'layers' | 'biomes', i: number)` | Method | Toggles a terrain layer or biome index in the erosion rule list. |
| `toggleErosionFlag(key: 'afterGenerate' | 'onGrow')` | Method | Toggles a specific flag within the erosion behaviour. |
| `erodeNow()` | Method | Applies the erosion rules immediately to the terrain, triggering a history save. |
| `toggleOutcrops()` | Method | Adds or removes the `TerrainOutcropsBehaviour` from the terrain's parent entity. |
| `setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event)` | Method | Updates a specific parameter of the outcrops behaviour. |
| `setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event)` | Method | Sets the size or slope pair parameters for the outcrops behaviour. |
| `toggleOutcropLayer(i: number)` | Method | Adds or removes a terrain layer from the outcrops behaviour's active layers. |
| `toggleOutcropTextures()` | Method | Toggles the use of terrain textures for outcrops. |
| `setOutcropColor(e: Event)` | Method | Sets the color for the outcrops behaviour. |
| `toggleGrass()` | Method | Adds or removes the `TerrainGrassBehaviour` from the terrain's parent entity. |
| `setGrass(key: 'density' | 'radius' | 'patches', e: Event)` | Method | Updates a specific parameter of the grass behaviour. |
| `addGrassKind(preset: GrassKind)` | Method | Adds a new grass kind preset to the grass behaviour. |
| `removeGrassKind(i: number)` | Method | Removes a grass kind preset by index. |
| `setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event)` | Method | Sets a numerical parameter for a specific grass kind. |
| `setKindColor(i: number, key: 'color' | 'tipColor', e: Event)` | Method | Sets a color parameter for a specific grass kind. |
| `setKindName(i: number, e: Event)` | Method | Sets the name for a specific grass kind. |
| `setCaveMode(mode: CaveMode)` | Method | Changes the mode of cave interaction (Create, Edit, Pit, Fill). |
| `setCaveKind(kind: CaveNodeKind)` | Method | Sets the type of a selected cave node. |
| `setCaveNode(key: 'r' | 'depth', e: Event)` | Method | Updates a specific numerical property of the selected cave node. |
| `setCaveRough(e: Event)` | Method | Sets the overall roughness parameter for cave drafting. |
| `setPitDepth(e: Event)` | Method | Sets the depth parameter for pit cave modes. |
| `deleteCaveNode()` | Method | Removes the currently selected node from the cave draft. |
| `applyCave()` | Method | Finalizes the cave draft, applying the resulting cave structure to the terrain. |
| `resetDraft()` | Method | Clears and resets the current cave drafting state. |
| `setBiomeBrush(k: number | null)` | Method | Sets the biome index to be painted onto new chunks. |
| `paintChunkBiome(cx: number, cz: number)` | Method | Applies a specific biome to a chunk at given coordinates. |
| `hoverCell(c: { cx: number; cz: number; state: string } | null)` | Method | Updates the hover state for the chunk grid view. |
| `cellClicked(cell: { cx: number; cz: number; state: string })` | Method | Handles user clicks on the chunk grid, triggering chunk creation or biome painting. |
| `exportPng()` | Method | Exports the terrain heightmap data as a PNG image. |
| `exportRaw()` | Method | Exports the terrain heightmap data as a raw binary file. |
| `loadHeightmap(e: Event)` | Method | Loads a heightmap file from a user input element. |
| `setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event)` | Method | Updates the heightmap loading options. |
| `toggleHmSmooth()` | Method | Toggles the smoothing algorithm used when importing a heightmap. |
| `createFromHeightmap()` | Method | Rebuilds the entire terrain using the loaded heightmap data. |
| `applyHeightmap()` | Method | Applies the loaded heightmap data as a height modification to the existing terrain. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages several distinct editing workflows: terrain sculpting via brush parameters, procedural generation via relief settings (which uses `generateRelief` and `reliefPreview`), biome application via `generate()`, and structural modification via cave drafting (`draftToCave`). State is persisted using a `WeakMap` keyed by the `TerrainBehaviour` instance. Preview rendering is handled asynchronously using `requestAnimationFrame` to provide immediate visual feedback for relief changes.
- **Side Effects:** The component interacts heavily with external state: it subscribes to `editorService.terrainHistoryChanged` to trigger UI updates, calls `this.terrain.undo()`/`this.terrain.redo()`, and modifies the terrain entity's behaviors (e.g., adding/removing `TerrainVegetationBehaviour`). It also triggers file downloads via `exportPng()` and `exportRaw()`.
- **Error Handling:** File loading (`loadHeightmap`) uses a `try...catch` block to handle I/O errors during heightmap reading, setting `hmError` upon failure. The `cellClicked` method includes confirmation dialogs (`ConfirmationService`) before performing destructive actions like chunk deletion.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`, `@angular/common`.
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [Icon](/src/app/components/icon/icon.md), [EditorService](/editor/services/editor.service.md), [ConfirmationService](/src/app/services/confirmation.service.md), [TerrainEditBehaviour](/editor/behaviours/scene-editor/terrain-edit.behaviour.md), [omega-game-engine](/omega-game-engine.md), [TerrainFactory](/editor/scene/terrain-factory.md), [TerrainGenerator](/editor/scene/terrain-generator.md).