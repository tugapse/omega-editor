## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainInspector | [src/editor/inspectors/terrain-inspector/terrain-inspector.ts](/src/editor/inspectors/terrain-inspector/terrain-inspector.ts) |

This component serves as the dedicated inspector panel for a `TerrainBehaviour` entity within the editor. Its primary responsibility is to expose a comprehensive UI interface that allows users to manipulate all aspects of the terrain, including sculpting, painting, layer management, vegetation growth, cave generation, and chunk placement. It manages the state of these various editing modes and tools, synchronizing user inputs with the underlying `TerrainBehaviour` instance.

Architecturally, `TerrainInspector` functions as a specialized UI controller. It consumes the `TerrainBehaviour` via an `@Input()` and uses `EditorService` to broadcast changes to the viewport tools. It maintains internal state, including memory for persistence across component reloads, and interacts heavily with specialized modules like `omega-game-engine` for terrain generation logic, while leveraging services like [ConfirmationService](/src/app/services/confirmation.service.md) for user confirmations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainInspector` | Class | Implements `OnInit` and `OnDestroy`. Manages the terrain inspector UI, state, and interaction with the terrain entity. |
| `Tab` | Type | Defines the available navigation tabs for the inspector: 'sculpt', 'paint', 'layers', 'plants', 'caves', or 'chunks'. |
| `InspectorMemory` | Interface | Defines the structure for storing the inspector's state when the component is closed. |
| `setTab(tab: Tab)` | Method | Changes the active tab in the inspector and updates the viewport tool state. |
| `setTool(tool: TerrainTool | null)` | Method | Explicitly sets or clears the active editing tool, triggering a state update. |
| `setStep(e: Event)` | Method | Updates the terrain step size based on an input event and publishes the change. |
| `setStamp(shape: StampShape)` | Method | Sets the current stamp shape used for terrain modification and publishes the change. |
| `setBrush(key: keyof BrushSettings, e: Event)` | Method | Updates specific parameters of the brush settings (e.g., radius, strength) and publishes the change. |
| `pickLayer(i: number)` | Method | Selects a specific terrain layer for editing and switches the tool to 'paint'. |
| `swatch(kind: GroundKind)` | Method | Generates or retrieves a cached URL for a specific ground texture swatch. |
| `undo()` | Method | Triggers the terrain's undo operation. |
| `redo()` | Method | Triggers the terrain's redo operation. |
| `bake()` | Method | Executes the terrain's rule baking process. |
| `clearPainting()` | Method | Clears any active painting operations on the terrain. |
| `setRelief(f: ReliefField, e: Event)` | Method | Applies a specific relief value to a field, scheduling a preview. |
| `setSeed(e: Event)` | Method | Sets the random seed for terrain generation and schedules a preview. |
| `randomSeed()` | Method | Sets the relief seed to a new random value and schedules a preview. |
| `applyReliefPreset(id: string)` | Method | Applies a predefined relief preset to the current relief settings and schedules a preview. |
| `revertRelief()` | Method | Resets the relief settings back to the values the terrain was last generated with and schedules a preview. |
| `layerChanged(textures?: boolean)` | Method | Notifies the terrain material that its properties have changed, potentially triggering texture updates. |
| `setLayerNumber(l: TerrainLayer, key: 'tiling' | 'normalStrength' | 'heightBlend' | 'slopeBlend' | 'noise', e: Event)` | Method | Updates a specific numerical property of a terrain layer. |
| `setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event)` | Method | Updates the min/max range for height or slope within a terrain layer. |
| `setGround(l: TerrainLayer, e: Event)` | Method | Sets the ground kind for a specific terrain layer. |
| `setName(l: TerrainLayer, e: Event)` | Method | Sets a custom name for a terrain layer. |
| `toggleAuto(l: TerrainLayer)` | Method | Toggles the automatic behavior setting for a terrain layer. |
| `addLayer()` | Method | Adds a new, default terrain layer to the terrain's material. |
| `removeLayer(i: number)` | Method | Removes a terrain layer at the specified index, adjusting layer indices if necessary. |
| `moveLayer(i: number, by: -1 | 1)` | Method | Moves a terrain layer up or down within the layer stack. |
| `setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event)` | Method | Updates a global material property like height blend or macro variation. |
| `toggleTriplanar()` | Method | Toggles the triplanar mapping setting on the terrain material and recompiles the terrain. |
| `toggleTrees()` | Method | Adds or removes the `TerrainVegetationBehaviour` from the terrain's parent entity. |
| `setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event)` | Method | Updates vegetation parameters for trees. |
| `toggleGrass()` | Method | Adds or removes the `TerrainGrassBehaviour` from the terrain's parent entity. |
| `toggleAutoFill(channel: PlantChannel)` | Method | Toggles the automatic growth behavior for either trees or grass. |
| `setPlantBrush(channel: PlantChannel, mode: PlantPaintMode)` | Method | Activates the plant brush tool for a specific channel and paint mode. |
| `plantBrushOn(channel: PlantChannel, mode: PlantPaintMode)` | Method | Checks if the plant brush is currently active for the given channel and mode. |
| `clearPlants(channel: PlantChannel)` | Method | Clears all painted plant instances for a specific channel on the terrain. |
| `setGrass(key: 'density' | 'radius' | 'patches', e: Event)` | Method | Updates parameters for grass growth. |
| `addGrassKind(preset: GrassKind)` | Method | Adds a new grass kind preset to the grass behaviour. |
| `removeGrassKind(i: number)` | Method | Removes a grass kind preset from the grass behaviour. |
| `setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event)` | Method | Updates numerical properties for a specific grass kind. |
| `setKindColor(i: number, key: 'color' | 'tipColor', e: Event)` | Method | Updates color properties for a specific grass kind using hex values. |
| `setKindName(i: number, e: Event)` | Method | Sets a custom name for a specific grass kind. |
| `setCaveMode(mode: CaveMode)` | Method | Changes the active cave creation/editing mode and resets the draft. |
| `setCaveKind(kind: CaveNodeKind)` | Method | Sets the type of the currently selected cave node in the draft. |
| `setCaveNode(key: 'r' | 'depth', e: Event)` | Method | Updates a numerical property (radius or depth) of the selected cave node. |
| `setCaveRough(e: Event)` | Method | Sets the roughness parameter for the cave draft. |
| `setPitDepth(e: Event)` | Method | Sets the pit depth for the cave tool. |
| `deleteCaveNode()` | Method | Removes the currently selected node from the cave draft. |
| `applyCave()` | Method | Finalizes the cave draft, applies it to the terrain, and resets the draft. |
| `resetDraft()` | Method | Resets the cave draft to a new, randomized state. |
| `hoverCell(c: { cx: number; cz: number; state: string } | null)` | Method | Updates the hover state for the chunk tool based on the grid cell under the cursor. |
| `cellClicked(cell: { cx: number; cz: number; state: string })` | Method | Handles chunk placement or deletion when a cell is clicked. |
| `exportPng()` | Method | Exports the terrain heightmap data as a PNG image file. |
| `exportRaw()` | Method | Exports the terrain heightmap data as a raw R16 file. |
| `loadHeightmap(e: Event)` | Method | Handles file input change to load a heightmap file into the inspector's state. |
| `setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event)` | Method | Updates the options used for heightmap processing. |
| `toggleHmSmooth()` | Method | Toggles the smoothing algorithm used when applying a heightmap. |
| `createFromHeightmap()` | Method | Rebuilds the entire terrain, replacing existing chunks and caves with data from the loaded heightmap. |
| `applyHeightmap()` | Method | Applies the loaded heightmap data as a single stroke onto the existing terrain structure. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages several distinct editing workflows (Sculpting, Painting, Layering, Caves, Chunks, Heightmaps). State persistence is handled via a `WeakMap` keyed by the `TerrainBehaviour` instance, saving the current tab, brush settings, and generator parameters upon destruction. Previewing relief is achieved asynchronously using `requestAnimationFrame` to draw a visual representation of the potential heightmap change onto a canvas element.
- **Side Effects:** The component interacts heavily with external state: it subscribes to `editorService.terrainHistoryChanged` to react to global terrain modifications. It mutates the state of the `TerrainBehaviour` instance passed via `@Input()`. It also triggers file download operations (`exportPng`, `exportRaw`) and interacts with the DOM for canvas rendering and file input handling.
- **Error Handling:** File loading (`loadHeightmap`) uses a `try...catch` block to handle potential file reading errors, setting an `hmError` state if reading fails. The `cellClicked` method uses [ConfirmationService](/src/app/services/confirmation.service.md) to prevent destructive actions like chunk deletion without user consent.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `ElementRef`, `Subscription`, `HTMLCanvasElement`, `Blob`, `ImageData`.
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [Icon](/src/app/components/icon/icon.md), [NgTemplateOutlet](/src/angular/common/ng-template-outlet.md), [EditorService](/src/editor/services/editor.service.md), [ConfirmationService](/src/app/services/confirmation.service.md), [TerrainBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainGrassBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainVegetationBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainLayer](/omega-game-engine/terrain-edit.behaviour.md), [ChunkToolState](/omega-game-engine/terrain-edit.behaviour.md), [CaveToolState](/omega-game-engine/terrain-edit.behaviour.md), [CaveMode](/omega-game-engine/terrain-edit.behaviour.md), [CaveNodeKind](/omega-game-engine/terrain-edit.behaviour.md), [BrushSettings](/omega-game-engine/terrain-edit.behaviour.md), [TerrainTool](/omega-game-engine/terrain-edit.behaviour.md), [TerrainGrassBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainVegetationBehaviour](/omega-game-engine/terrain-edit.behaviour.md), [TerrainLayer](/omega-game-engine/terrain-edit.behaviour.md), [TerrainBehaviour](/omega-game-engine/terrain-edit.behaviour.md).