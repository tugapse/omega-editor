## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainInspector | [editor/inspectors/terrain-inspector/terrain-inspector.ts](/editor/inspectors/terrain-inspector/terrain-inspector.ts) |

This component serves as the comprehensive inspector panel for a `TerrainBehaviour` entity, providing developers with granular control over all aspects of the terrain geometry and appearance. It manages tools for sculpting, painting, layering, biome generation, cave carving, chunk placement, and heightmap manipulation. Its primary responsibility is to expose the complex state and manipulation methods of the terrain to the user interface.

Architecturally, `TerrainInspector` acts as a controller/view model for the `TerrainBehaviour` instance it receives via the `@Input() terrain`. It integrates various specialized behaviors and services—such as those found in [editor/behaviours/scene-editor/terrain-edit.behaviour.md] and [editor/scene/terrain-generator.ts](/editor/scene/terrain-generator.ts)—to allow for complex, multi-faceted editing workflows within the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainInspector` | Class | Manages the state and controls for editing a `TerrainBehaviour`. |
| `setTab(tab: Tab)` | Method | Switches the active editing tab within the inspector (e.g., 'sculpt', 'paint', 'layers'). |
| `setTool(tool: TerrainTool | null)` | Method | Sets or clears the active editing tool for the viewport. |
| `setStep(e: Event)` | Method | Updates the terrain step size based on user input. |
| `setStamp(shape: StampShape)` | Method | Sets the shape used for stamping operations. |
| `setBrush(key: keyof BrushSettings, e: Event)` | Method | Updates parameters of the brush settings (e.g., radius, strength). |
| `pickLayer(i: number)` | Method | Selects a specific terrain layer for editing. |
| `swatch(kind: GroundKind)` | Method | Returns the URL for a visual swatch of a specific ground kind. |
| `undo()` | Method | Executes the terrain's undo operation. |
| `redo()` | Method | Executes the terrain's redo operation. |
| `bake()` | Method | Applies terrain rules to finalize the terrain state. |
| `clearPainting()` | Method | Clears any active painting operations on the terrain. |
| `setRelief(f: ReliefField, e: Event)` | Method | Sets a specific relief parameter (e.g., seed, slope) based on user input. |
| `setSeed(e: Event)` | Method | Sets the random seed for terrain generation and triggers a preview. |
| `randomSeed()` | Method | Generates and applies a new random seed to the terrain relief. |
| `applyReliefPreset(id: string)` | Method | Applies a predefined relief configuration to the terrain. |
| `revertRelief()` | Method | Reverts the terrain relief settings back to the last saved state. |
| `toggleBiomes()` | Method | Toggles the visibility and generation of biomes on the terrain. |
| `setBiomeField(f: BiomeField, e: Event)` | Method | Sets a specific parameter for a biome field. |
| `toggleBiomeList()` | Method | Toggles the visibility of the biome list summary in the inspector. |
| `toggleBiome(k: number)` | Method | Toggles the visibility of a specific biome in the inspector. |
| `openBiome(k: number)` | Method | Forces a specific biome to be fully visible in the inspector. |
| `addBiome()` | Method | Adds a new biome definition to the terrain's biome options. |
| `removeBiome(k: number)` | Method | Removes an existing biome definition from the terrain. |
| `editBiome(k: number, change: Partial<TerrainBiome>)` | Method | Modifies an existing biome's properties. |
| `setBiomeNumber(k: number, key: 'upTo' | 'trees' | 'grass', e: Event)` | Method | Sets a numerical value for a biome property (e.g., 'upTo' percentage). |
| `toggleBiomeLayer(k: number, layer: number)` | Method | Toggles the visibility of a biome layer on the terrain. |
| `applyBiomeLooks()` | Method | Applies the current biome settings to the terrain's relief structure without changing heights. |
| `generate()` | Method | Executes the terrain generation process using current relief and biome settings. |
| `setLayerNumber(l: TerrainLayer, key: 'tiling' | 'normalStrength' | 'heightBlend' | 'slopeBlend' | 'noise', e: Event)` | Method | Sets a specific property for a terrain layer. |
| `setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event)` | Method | Sets the min/max range for a terrain layer property. |
| `setGround(l: TerrainLayer, e: Event)` | Method | Sets the ground kind for a specific terrain layer. |
| `setName(l: TerrainLayer, e: Event)` | Method | Sets a custom name for a terrain layer. |
| `toggleAuto(l: TerrainLayer)` | Method | Toggles the automatic calculation mode for a terrain layer. |
| `addLayer()` | Method | Adds a new, default terrain layer to the material stack. |
| `removeLayer(i: number)` | Method | Removes a terrain layer at the specified index. |
| `moveLayer(i: number, by: -1 | 1)` | Method | Moves a terrain layer up or down in the stack. |
| `setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event)` | Method | Sets a global material property affecting all layers. |
| `toggleTriplanar()` | Method | Toggles the use of triplanar mapping for terrain textures. |
| `toggleTrees()` | Method | Adds or removes the tree vegetation behaviour from the terrain entity. |
| `setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event)` | Method | Adjusts parameters for the tree vegetation behaviour. |
| `togglePebbles()` | Method | Adds or removes the pebbles behaviour from the terrain entity. |
| `setPebbles(key: 'density' | 'radius' | 'clusters' | 'maxSlope' | 'variation' | 'seed', e: Event)` | Method | Adjusts parameters for the pebbles behaviour. |
| `setPebbleSize(end: 0 | 1, e: Event)` | Method | Sets the size parameters for the pebbles behaviour. |
| `setPebbleColor(e: Event)` | Method | Sets the color for the pebbles behaviour. |
| `togglePebbleLayer(i: number)` | Method | Toggles the inclusion of a specific layer in the pebbles behaviour. |
| `toggleErosion()` | Method | Adds or removes the erosion behaviour from the terrain entity. |
| `setErosion(key: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed', e: Event)` | Method | Adjusts parameters for the erosion behaviour. |
| `setErosionBand(key: 'slope' | 'heights', end: 0 | 1, e: Event)` | Method | Sets the min/max values for erosion bands. |
| `toggleErosionList(key: 'layers' | 'biomes', i: number)` | Method | Toggles the inclusion of a layer or biome in erosion rules. |
| `toggleErosionFlag(key: 'afterGenerate' | 'onGrow')` | Method | Toggles specific flags within the erosion behaviour. |
| `erodeNow()` | Method | Triggers the terrain erosion process. |
| `toggleOutcrops()` | Method | Adds or removes the rock outcrop behaviour from the terrain entity. |
| `setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event)` | Method | Adjusts parameters for the rock outcrop behaviour. |
| `setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event)` | Method | Sets the size or slope pair for the outcrop behaviour. |
| `toggleOutcropLayer(i: number)` | Method | Toggles the inclusion of a specific layer in the outcrop behaviour. |
| `toggleOutcropTextures()` | Method | Toggles the use of terrain textures for outcrops. |
| `setOutcropColor(e: Event)` | Method | Sets the color for the rock outcrop behaviour. |
| `toggleGrass()` | Method | Adds or removes the grass vegetation behaviour from the terrain entity. |
| `setGrass(key: 'density' | 'radius' | 'patches', e: Event)` | Method | Adjusts parameters for the grass vegetation behaviour. |
| `addGrassKind(preset: GrassKind)` | Method | Adds a new grass type preset to the grass behaviour. |
| `removeGrassKind(i: number)` | Method | Removes a specific grass type from the grass behaviour. |
| `setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event)` | Method | Sets a numerical parameter for a specific grass kind. |
| `setKindColor(i: number, key: 'color' | 'tipColor', e: Event)` | Method | Sets the color parameters for a specific grass kind. |
| `setKindName(i: number, e: Event)` | Method | Sets a custom name for a specific grass kind. |
| `setCaveMode(mode: CaveMode)` | Method | Changes the operational mode of the cave tool (Create, Edit, Pit, Fill). |
| `setCaveKind(kind: CaveNodeKind)` | Method | Sets the type of a selected cave node. |
| `setCaveNode(key: 'r' | 'depth', e: Event)` | Method | Adjusts a numerical property of the currently selected cave node. |
| `setCaveRough(e: Event)` | Method | Sets the roughness parameter for the cave draft. |
| `setPitDepth(e: Event)` | Method | Sets the depth parameter for cave pit operations. |
| `deleteCaveNode()` | Method | Removes the currently selected node from the cave draft. |
| `applyCave()` | Method | Finalizes the cave draft, applying the carved space to the terrain. |
| `resetDraft()` | Method | Resets the current cave editing draft to a fresh state. |
| `setBiomeBrush(k: number | null)` | Method | Sets the biome index to be applied when chunk painting is active. |
| `paintChunkBiome(cx: number, cz: number)` | Method | Applies a specific biome to a chunk at given coordinates. |
| `hoverCell(c: { cx: number; cz: number; state: string } | null)` | Method | Updates the hover state for chunk placement visualization. |
| `cellClicked(cell: { cx: number; cz: number; state: string })` | Method | Handles clicks on the grid, either placing a chunk or interacting with existing ones. |
| `exportPng()` | Method | Exports the terrain heightmap data as a PNG image file. |
| `exportRaw()` | Method | Exports the terrain heightmap data as a raw R16 binary file. |
| `loadHeightmap(e: Event)` | Method | Triggers file selection and loads a heightmap file into the inspector. |
| `setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event)` | Method | Updates the heightmap loading options. |
| `toggleHmSmooth()` | Method | Toggles the smoothing algorithm applied when importing a heightmap. |
| `createFromHeightmap()` | Method | Rebuilds the entire terrain from the loaded heightmap, overwriting existing data. |
| `applyHeightmap()` | Method | Applies the loaded heightmap data as a height modification to the existing terrain (non-destructive). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages multiple distinct editing modes (Sculpt, Paint, Layers, Biomes, Caves, Chunks, Heightmaps). State persistence is handled by saving the inspector's current configuration (`InspectorMemory`) onto the `TerrainBehaviour` instance upon destruction (`ngOnDestroy`) and restoring it upon initialization (`ngOnInit`). Preview rendering is managed asynchronously using `requestAnimationFrame` to provide real-time feedback for relief and biome previews.
- **Side Effects:** The component interacts heavily with external systems: it calls `this.editorService.terrainHistoryChanged.emit()` to notify the application of state changes, interacts with the DOM to render previews (`previewEl`, `biomeMapEl`, `biomeBarEl`), and uses `ConfirmationService` to prompt destructive actions (e.g., deleting chunks, creating from heightmap).
- **Error Handling:** File loading in `loadHeightmap` uses a `try...catch` block to handle file reading errors, setting `hmError` if the file cannot be read. The component checks for the existence of behaviors (e.g., `this.trees`, `this.erosion`) before calling methods on them, preventing runtime errors if a behavior is not active.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `rxjs`, `document` (DOM manipulation)
- **Internal:** [editor/components/inpector-toggle-panel/inpector-toggle-panel.ts](/editor/components/inpector-toggle-panel/inpector-toggle-panel.ts), [app/components/icon/icon.ts](/app/components/icon/icon.ts), [app/services/confirmation.service.ts](/app/services/confirmation.service.ts), [editor/behaviours/scene-editor/terrain-edit.behaviour.ts](/editor/behaviours/scene-editor/terrain-edit.behaviour.md), [editor/services/editor.service.ts](/editor/services/editor.service.ts), [editor/scene/terrain-factory.ts](/editor/scene/terrain-factory.md), [editor/scene/terrain-generator.ts](/editor/scene/terrain-generator.ts)
