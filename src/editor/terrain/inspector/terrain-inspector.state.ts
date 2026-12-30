import { inject, Injectable, Injector } from "@angular/core";
import {
  CaveToolState,
  ChunkToolState,
  MaskToolState,
  ShapeToolState,
  TerrainTool,
} from "@editor/terrain/tools/terrain-edit.behaviour";
import { ReliefMask } from "@editor/terrain/relief/relief-mask";
import { FrameJob, JobSteps } from "@editor/terrain/jobs/frame-job";
import { TerrainLock } from "@editor/terrain/jobs/terrain-lock";
import { ReliefSettings, ReliefOptions } from "@editor/terrain/relief/relief-options";
import { EditorResourceLoader } from "@editor/assets/editor-resource-loader.service";
import { EditorService } from "@editor/core/editor.service";
import { SceneHistoryService } from "@editor/scene/history/scene-history.service";
import { SceneTreeMenuService } from "@editor/scene/tree/scene-tree-menu.service";
import {
  BiomeOptions,
  BrushSettings,
  GroundKind,
  PlantChannel,
  PlantPaintMode,
  ReliefFieldOptions,
  StampShape,
  TerrainBehaviour,
  TerrainBiome,
  TerrainErosionBehaviour,
  TerrainGrassBehaviour,
  TerrainLayer,
  TerrainOutcropsBehaviour,
  TerrainPebblesBehaviour,
  TerrainVegetationBehaviour,
  Biomes,
  CaveDrafts,
  Heightmaps,
  TerrainRelief,
} from "omega-game-engine";
import { Subject, Subscription } from "rxjs";
import { TerrainTab, TerrainLabels } from "./terrain-labels";
import { PlantKinds, PlantSource } from "./components/shared/terrain-plant-kinds/plant-kinds";
import { BIOME_COLORS, BiomeEditor } from "@editor/terrain/relief/biome-editor";
import { HeightmapTerrainOptions, heightmapSources } from "@editor/terrain/heightmap/heightmap-terrain";
import { LoadedHeightmap } from "@editor/terrain/heightmap/heightmap-file.service";
import { HexColor } from "../../../shared/hex-color";

/** What the inspector remembers of a terrain while it is closed: its tab, brushes and generator state. */
export interface InspectorMemory {
  tab: TerrainTab;
  layer: number;
  brush: BrushSettings;
  step: number;
  stampShape: StampShape;
  relief: ReliefSettings;
  biomes: BiomeOptions | null;
  growRelief: boolean;
  plantMode: PlantPaintMode;
  plantKinds: Partial<Record<PlantChannel, number>>;
  folded: string[];
  /** The biomes shown in full. */
  openBiomes: number[];
  /** The biome a click gives a chunk (Chunks tab). */
  biomeBrush: number | null;
  /** Whether the generator acts only where the mask is painted, and the mask's brush. */
  maskOn: boolean;
  maskBrush: BrushSettings;
}

/** A long job on the terrain (Generate, Erode now) and how far it got. */
export interface TerrainJobState {
  kind: "generate" | "erode" | "layers";
  progress: number;
  handle: FrameJob;
}

const memory = new WeakMap<TerrainBehaviour, InspectorMemory>();

/** No recipe shape to edit. */
export const NO_SHAPE_TOOL: ShapeToolState = {
  shape: () => null,
  map: () => null,
  update: () => {},
  paint: () => {},
  brush: () => ({ radius: 60, strength: 0.5, hardness: 0.3 }),
  done: () => {},
};
/** Each terrain's generator mask: kept while the editor is open, never saved. */
const masks = new WeakMap<TerrainBehaviour, ReliefMask>();

/**
 * Component-scoped state and viewport bridge shared by TerrainInspector and its internal tabs.
 * Provided on TerrainInspector so each inspector instance owns its own state while persisting
 * per-terrain UI memory in a module-level WeakMap.
 * @injectable()
 */
@Injectable()
export class TerrainInspectorStateService {
  terrain!: TerrainBehaviour;

  tab: TerrainTab = "sculpt";
  tool: TerrainTool | null = null;
  layer = 0;
  brush: BrushSettings = { radius: 10, strength: 0.5, hardness: 0.35 };
  relief: ReliefSettings = ReliefOptions.from();
  biomes: BiomeOptions | null = null;
  plantMode: PlantPaintMode = "draw";
  plantChannel: PlantChannel = "trees";
  /** What each channel's brush draws by itself: a mark, or none for any. */
  private plantKinds: Partial<Record<PlantChannel, number>> = {};
  folded = new Set<string>(["generator", "recipe"]);
  openBiomes = new Set<number>();
  growRelief = true;
  step = 6;
  stampShape: StampShape = "hill";
  biomeBrush: number | null = null;
  /** The generator acts only where the mask is painted. */
  maskOn = false;
  maskBrush: BrushSettings = { radius: 60, strength: 0.5, hardness: 0.3 };
  maskErase = false;
  mask!: ReliefMask;
  /** The long job running (the generator's or the erosion's), if any. */
  job: TerrainJobState | null = null;

  /** Loaded heightmap state kept across tab switches within the same inspector session. */
  heightmap?: LoadedHeightmap;
  hmOptions: HeightmapTerrainOptions = {
    width: 512,
    minHeight: 0,
    maxHeight: 100,
    smooth: true,
  };
  hmError = "";

  cave!: CaveToolState;
  readonly chunkTool: ChunkToolState = {
    hover: null,
    add: (cx, cz) => this.addOrGrowChunk(cx, cz),
    paintBiome: null,
  };
  /** The relief recipe's shape in the viewport (set by the recipe section while it is open). */
  shapeTool: ShapeToolState = NO_SHAPE_TOOL;

  readonly maskTool: MaskToolState = {
    erase: false,
    brush: () => this.maskBrush,
    paint: (x, z, dt) => {
      if (
        this.mask.paint(this.terrain.grid,
          x,
          z,
          this.maskBrush,
          dt,
          this.maskTool.erase,
        )
      )
        this.requestPreview();
    },
    mask: () => this.mask,
  };

  /** Emits whenever relief or biome settings change and preview canvases should redraw. */
  readonly previewChanged$ = new Subject<void>();

  private swatches = new Map<string, string>();
  private readonly history = inject(SceneHistoryService);
  private readonly injector = inject(Injector);
  private historySub?: Subscription;
  private onChanged: () => void = () => {};
  private readonly resourceLoader = inject(EditorResourceLoader, {
    optional: true,
  });

  /**
   * Creates an instance of TerrainInspectorStateService.
   * @param editorService The service providing access to the editor state and history.
   */
  constructor(private readonly editorService: EditorService) {}

  /**
   * Initializes the inspector state for a given terrain behaviour.
   * Loads state from memory if available, or initializes from terrain properties.
   * @param terrain The TerrainBehaviour instance to inspect.
   * @param onChanged A callback function to notify when the state changes.
   */
  init(terrain: TerrainBehaviour, onChanged: () => void): void {
    this.terrain = terrain;
    this.onChanged = onChanged;
    this.cave = {
      mode: "create",
      draft: CaveDrafts.empty(0.7, Math.floor(Math.random() * 1e6)),
      pitDepth: 12,
      changed: () => this.onChanged(),
    };

    let mask = masks.get(this.terrain);
    if (!mask) {
      mask = new ReliefMask(this.terrain.settings.resolution);
      masks.set(this.terrain, mask);
    }
    mask.fit(this.terrain.settings.resolution);
    this.mask = mask;

    const source = heightmapSources.get(this.terrain);
    if (source) {
      this.heightmap = source.loaded;
      this.hmOptions = { ...source.options };
    }

    const m = memory.get(this.terrain);
    if (m) {
      this.tab = m.tab;
      this.layer = Math.min(m.layer, Math.max(this.layers.length - 1, 0));
      this.brush = { ...m.brush };
      this.step = m.step;
      this.stampShape = m.stampShape;
      this.relief = { ...m.relief };
      this.biomes = m.biomes ? Biomes.clone(m.biomes) : null;
      this.growRelief = m.growRelief;
      this.plantMode = m.plantMode;
      this.plantKinds = { ...m.plantKinds };
      this.folded = new Set(m.folded);
      const count = this.biomes?.biomes.length ?? 0;
      this.openBiomes = new Set(m.openBiomes.filter((k) => k < count));
      this.maskOn = m.maskOn;
      this.maskBrush = { ...m.maskBrush };
      if (m.biomeBrush !== null && m.biomeBrush < this.terrainBiomes.length) {
        this.setBiomeBrush(m.biomeBrush);
      }
    } else if (this.terrain.relief) {
      this.relief = ReliefOptions.from(this.terrain.relief);
      this.biomes = this.terrain.relief.biomes
        ? Biomes.clone(this.terrain.relief.biomes)
        : null;
    }

    this.historySub = this.editorService.terrainHistoryChanged.subscribe(() => {
      // An undo may have taken the picked layer away.
      this.layer = Math.min(this.layer, Math.max(this.layers.length - 1, 0));
      this.onChanged();
    });
    if (this.tab === "chunks") {
      this.tool = "chunks";
      this.publish();
    }
  }

  /**
   * Cleans up resources and saves the current state back into memory for later retrieval.
   */
  destroy(): void {
    this.historySub?.unsubscribe();
    this.previewChanged$.complete();
    if (this.terrain) {
      memory.set(this.terrain, {
        tab: this.tab,
        layer: this.layer,
        brush: { ...this.brush },
        step: this.step,
        stampShape: this.stampShape,
        relief: { ...this.relief },
        biomes: this.biomes ? Biomes.clone(this.biomes) : null,
        growRelief: this.growRelief,
        plantMode: this.plantMode,
        plantKinds: { ...this.plantKinds },
        folded: [...this.folded],
        openBiomes: [...this.openBiomes],
        biomeBrush: this.biomeBrush,
        maskOn: this.maskOn,
        maskBrush: { ...this.maskBrush },
      });
      if (this.editorService.terrainTool.value?.terrain === this.terrain) {
        this.editorService.terrainTool.next(null);
      }
    }
  }

  // ---- Getters ----

  /**
   * @returns The material associated with the terrain.
   */
  get material() {
    return this.terrain.material;
  }
  /**
   * @returns An array of terrain layers.
   */
  get layers(): TerrainLayer[] {
    return this.terrain.material.layers;
  }
  /**
   * @returns The terrain settings object.
   */
  get settings() {
    return this.terrain.settings;
  }
  /**
   * @returns True if there is a step to undo, of the terrain or of anything else in the scene.
   */
  get canUndo(): boolean {
    return !this.busy && this.history.canUndo();
  }
  /**
   * @returns True if there is a step to redo.
   */
  get canRedo(): boolean {
    return !this.busy && this.history.canRedo();
  }

  /**
   * @returns The vegetation behaviour applied to the terrain, or undefined.
   */
  get trees(): TerrainVegetationBehaviour | undefined {
    return (
      this.terrain.parent?.getBehaviour(TerrainVegetationBehaviour) ?? undefined
    );
  }

  /**
   * @returns The grass behaviour applied to the terrain, or undefined.
   */
  get grass(): TerrainGrassBehaviour | undefined {
    return (
      this.terrain.parent?.getBehaviour(TerrainGrassBehaviour) ?? undefined
    );
  }

  /**
   * @returns The pebbles behaviour applied to the terrain, or undefined.
   */
  get pebbles(): TerrainPebblesBehaviour | undefined {
    return (
      this.terrain.parent?.getBehaviour(TerrainPebblesBehaviour) ?? undefined
    );
  }

  /**
   * @returns The outcrops behaviour applied to the terrain, or undefined.
   */
  get outcrops(): TerrainOutcropsBehaviour | undefined {
    return (
      this.terrain.parent?.getBehaviour(TerrainOutcropsBehaviour) ?? undefined
    );
  }

  /**
   * @returns The erosion behaviour applied to the terrain, or undefined.
   */
  get erosion(): TerrainErosionBehaviour | undefined {
    return (
      this.terrain.parent?.getBehaviour(TerrainErosionBehaviour) ?? undefined
    );
  }

  /**
   * @returns The biomes the terrain was generated with (what chunks can be given).
   */
  get terrainBiomes(): TerrainBiome[] {
    return this.terrain.relief?.biomes?.biomes ?? [];
  }

  /**
   * @returns True if some chunks have biome overrides applied.
   */
  get hasChunkBiomes(): boolean {
    return this.terrain.grid.biomeOverrides().length > 0;
  }

  /**
   * @returns True if the current relief settings differ from the last generated relief.
   */
  get reliefChanged(): boolean {
    const r = this.terrain.relief;
    return (
      !r ||
      (Object.keys(this.relief) as (keyof ReliefSettings)[]).some(
        (k) => r[k] !== this.relief[k],
      ) ||
      !BiomeEditor.same(r.biomes, this.biomes)
    );
  }

  // ---- Fold state ----

  /**
   * Checks if a specific ID is currently folded in the inspector.
   * @param id The identifier to check.
   * @returns True if the ID is folded, false otherwise.
   */
  isFolded(id: string): boolean {
    return this.folded.has(id);
  }

  /**
   * Sets the folded state for a specific ID.
   * @param id The identifier.
   * @param folded True to fold, false to unfold.
   */
  setFolded(id: string, folded: boolean): void {
    if (folded) this.folded.add(id);
    else this.folded.delete(id);
  }

  /**
   * Toggles the folded state of a specific ID.
   * @param id The identifier to toggle.
   */
  toggleFold(id: string): void {
    this.setFolded(id, !this.folded.has(id));
  }

  // ---- Tabs & Viewport tool ----

  /**
   * Sets the active tab in the inspector.
   * @param tab The new TerrainTab.
   */
  setTab(tab: TerrainTab): void {
    this.tab = tab;
    // The Chunks tab shows where chunks can go in the viewport, and adds them from there.
    this.tool = tab === "chunks" ? "chunks" : null;
    this.chunkTool.hover = null;
    this.publish();
  }

  /**
   * Sets the active tool for the viewport interaction.
   * @param tool The new TerrainTool, or null to clear the tool.
   */
  setTool(tool: TerrainTool | null): void {
    this.tool = this.tool === tool ? null : tool;
    this.publish();
  }

  /**
   * Updates a specific value within the brush settings.
   * @param key The key of the BrushSettings to modify.
   * @param value The new numeric value.
   */
  setBrushValue(key: keyof BrushSettings, value: number): void {
    this.brush[key] = value;
    this.publish();
  }

  // ---- Generator mask ----

  /**
   * @returns The mask the generator and the erosion follow: null while the generator acts everywhere.
   */
  activeMask(): ReliefMask | null {
    return this.maskOn ? this.mask : null;
  }

  /**
   * @returns True if the mask has some paint (or is read inverted).
   */
  get maskPainted(): boolean {
    return this.mask.inverted || this.mask.isPainted();
  }

  /**
   * Turns "only where painted" on or off; turning it off puts the mask brush down.
   */
  toggleMask(): void {
    this.maskOn = !this.maskOn;
    if (!this.maskOn && this.tool === "mask") this.setTool("mask");
    this.requestPreview();
  }

  /**
   * Picks the mask brush (paint or erase), or puts it down if it is already on.
   * @param erase True for the eraser.
   */
  setMaskBrush(erase: boolean): void {
    const same = this.tool === "mask" && this.maskErase === erase;
    this.maskErase = erase;
    this.maskTool.erase = erase;
    this.tool = same ? null : "mask";
    this.publish();
  }

  /**
   * @param erase True for the eraser.
   * @returns True if that mask brush is the viewport's tool.
   */
  maskBrushOn(erase: boolean): boolean {
    return this.tool === "mask" && this.maskErase === erase;
  }

  /**
   * Changes one of the mask brush's settings.
   * @param key The setting.
   * @param value Its new value.
   */
  setMaskBrushValue(key: keyof BrushSettings, value: number): void {
    this.maskBrush = { ...this.maskBrush, [key]: value };
    this.publish();
  }

  /** Reads the mask the other way round. */
  invertMask(): void {
    this.mask.invert();
    this.requestPreview();
  }

  /** Takes all the paint off the mask. */
  clearMask(): void {
    this.mask.clear();
    this.requestPreview();
  }

  // ---- Long jobs ----

  /**
   * @returns True while a job is changing this terrain (its tools and undo wait).
   */
  get busy(): boolean {
    return TerrainLock.isBusy(this.terrain);
  }

  /**
   * Runs a long job on the terrain a slice a frame, showing its progress.
   * @param kind What it is (for the button that shows the progress).
   * @param steps The job's steps.
   * @returns True if it ran to the end, false if it was cancelled.
   */
  async runJob(
    kind: TerrainJobState["kind"],
    steps: JobSteps,
  ): Promise<boolean> {
    let shownAt = 0;
    const handle = new FrameJob(steps, {
      progress: (f) => {
        if (!this.job) return;
        this.job.progress = f;
        // Redraw the panel a few times a second, not every frame.
        const now = performance.now();
        if (now - shownAt > 200) {
          shownAt = now;
          this.onChanged();
        }
      },
    });
    this.job = { kind, progress: 0, handle };
    this.onChanged();
    try {
      return await TerrainLock.hold(this.terrain, handle);
    } finally {
      this.job = null;
      this.onChanged();
    }
  }

  /** Redraws the inspector panel. */
  notifyChanged(): void {
    this.onChanged();
  }

  /** Stops the running job (its caller undoes what it did). */
  cancelJob(): void {
    this.job?.handle.cancel();
  }

  /**
   * Publishes the current state of the inspector to the editor service's terrain tool stream.
   */
  publish(): void {
    this.editorService.terrainTool.next(
      this.tool
        ? {
            terrain: this.terrain,
            tool: this.tool,
            layer: this.layer,
            brush: this.brush,
            step: this.step,
            stampShape: this.stampShape,
            cave: this.cave,
            plants: { channel: this.plantChannel, mode: this.plantMode, kind: this.plantKindOf(this.plantChannel) },
            chunks: this.chunkTool,
            mask: this.maskTool,
            shape: this.shapeTool,
          }
        : null,
    );
  }

  // ---- History & Scene notifications ----

  /**
   * Undoes the last step of the scene, as Ctrl+Z does.
   */
  undo(): void {
    void this.injector.get(SceneTreeMenuService).undo();
  }
  /**
   * Redoes the last undone step of the scene.
   */
  redo(): void {
    void this.injector.get(SceneTreeMenuService).redo();
  }

  /**
   * Notifies the editor service that the terrain history has changed.
   */
  notifyHistoryChanged(): void {
    this.editorService.terrainHistoryChanged.emit();
  }

  /**
   * Tells the editor the scene was edited (so it is saved).
   */
  notifySceneEdited(): void {
    this.editorService.sceneEdited.emit();
  }

  /**
   * Notifies the editor service that the scene has been updated.
   */
  notifySceneUpdated(): void {
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  /**
   * Requests a redraw of the preview canvases.
   */
  requestPreview(): void {
    this.previewChanged$.next();
  }

  // ---- Relief & Biomes helpers ----

  /**
   * @returns The relief options structure suitable for the engine, including biomes if present.
   */
  reliefOptions(): ReliefFieldOptions {
    return {
      ...this.relief,
      ...(this.biomes ? { biomes: Biomes.clone(this.biomes) } : {}),
    };
  }

  /**
   * Gets the hexadecimal color string for a specific biome.
   * @param b The TerrainBiome instance.
   * @param k The biome index.
   * @returns The hex color string.
   */
  biomeColor(b: TerrainBiome, k: number): string {
    return HexColor.from(b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]);
  }

  // ---- Chunks helpers (shared with viewport ChunkToolState) ----

  /**
   * Sets the biome brush value, updating the chunk tool's paint function accordingly.
   * @param k The biome index to set, or null to clear the selection.
   */
  setBiomeBrush(k: number | null): void {
    this.biomeBrush = this.biomeBrush === k ? null : k;
    this.chunkTool.paintBiome =
      this.biomeBrush === null
        ? null
        : (cx, cz) => this.paintChunkBiome(cx, cz);
  }

  /**
   * Paints a specific biome onto a chunk at the given coordinates.
   * @param cx The chunk X coordinate.
   * @param cz The chunk Z coordinate.
   */
  paintChunkBiome(cx: number, cz: number): void {
    if (this.biomeBrush === null || !this.terrain.grid.get(cx, cz)) return;
    this.terrain.setChunkBiome(cx, cz, this.biomeBrush);
    this.terrain.refreshBiomes();
    this.notifySceneEdited();
    this.onChanged();
  }

  /**
   * Adds a new chunk or grows an existing one based on terrain relief settings.
   * @param cx The chunk X coordinate.
   * @param cz The chunk Z coordinate.
   */
  addOrGrowChunk(cx: number, cz: number): void {
    if (this.growRelief && this.terrain.grid.count) {
      const grown = this.terrain.growChunk(
        cx,
        cz,
        TerrainRelief.heightField(
          this.terrain.relief ?? this.reliefOptions(),
          Heightmaps.areaOf(this.terrain.grid),
          null,
          this.terrain.grid.biomeOverrides(),
        ),
      );
      const er = this.erosion;
      if (er?.onGrow) er.apply([grown]);
    } else {
      this.terrain.addChunk(cx, cz);
    }
    this.notifySceneEdited();
  }

  // ---- Swatches ----

  /**
   * Retrieves the URL for a ground swatch based on its kind.
   * Caches the generated URL for subsequent calls.
   * @param kind The GroundKind to swatch.
   * @returns The URL string for the swatch.
   */
  swatch(kind: GroundKind): string {
    let url = this.swatches.get(kind);
    if (!url) {
      url = TerrainLabels.groundSwatch(kind);
      this.swatches.set(kind, url);
    }
    return url;
  }

  /**
   * Generates the CSS background-image URL for a terrain layer.
   * Uses a loaded albedo URI if available, otherwise uses the procedural ground swatch.
   * @param layer The TerrainLayer instance.
   * @returns The CSS background-image URL string.
   */
  layerSwatch(layer: TerrainLayer): string {
    const preview = layer.albedoUri
      ? this.resourceLoader?.previewUrl(layer.albedoUri)
      : null;
    return preview ? `url(${preview})` : this.swatch(layer.ground);
  }

  // ---- Plant brush helpers ----

  /**
   * Retrieves the specific plant behaviour for a given channel.
   * @param channel The PlantChannel to query.
   * @returns Its auto-fill and what it grows, or undefined if the behaviour is not present.
   */
  plantsOf(channel: PlantChannel): ({ autoFill: boolean } & PlantSource) | undefined {
    switch (channel) {
      case "trees":
        return this.trees;
      case "grass":
        return this.grass;
      case "stones":
        return this.pebbles;
      case "rocks":
        return this.outcrops;
    }
  }

  /**
   * Checks if the plant behaviour for a channel has auto-filling enabled.
   * @param channel The PlantChannel to check.
   * @returns True if auto-fill is enabled, false otherwise.
   */
  autoFillOn(channel: PlantChannel): boolean {
    return this.plantsOf(channel)?.autoFill ?? false;
  }

  /**
   * Toggles the auto-fill setting for a specific plant channel behaviour.
   * @param channel The PlantChannel whose auto-fill state is to be toggled.
   */
  toggleAutoFill(channel: PlantChannel): void {
    const b = this.plantsOf(channel);
    if (b) b.autoFill = !b.autoFill;
  }

  /**
   * Sets the active plant channel and painting mode, updating the inspector tool.
   * @param channel The PlantChannel to select.
   * @param mode The PlantPaintMode to use.
   */
  setPlantBrush(channel: PlantChannel, mode: PlantPaintMode): void {
    const same =
      this.tool === "plants" &&
      this.plantChannel === channel &&
      this.plantMode === mode;
    this.plantChannel = channel;
    this.plantMode = mode;
    this.tool = same ? null : "plants";
    this.publish();
  }

  /** What a channel's brush draws by itself: its mark, or 0 for any (also when it is no longer there). */
  plantKindOf(channel: PlantChannel): number {
    const mark = this.plantKinds[channel];
    return mark && PlantKinds.of(channel, this.plantsOf(channel)).some((k) => k.mark === mark) ? mark : 0;
  }

  /**
   * Sets what a channel's brush draws, and takes that brush.
   * @param index One of `PlantKinds.of`, or -1 for any.
   */
  setPlantKind(channel: PlantChannel, index: number): void {
    const source = this.plantsOf(channel);
    if (!source) return;
    this.plantKinds[channel] = index < 0 ? 0 : PlantKinds.markOf(source, index);
    this.tool = null;
    this.setPlantBrush(channel, "draw");
    this.notifySceneEdited();
  }

  /**
   * Checks if the plant brush is currently active for a specific channel and mode.
   * @param channel The PlantChannel to check.
   * @param mode The PlantPaintMode to check against.
   * @returns True if the brush is active for this combination, false otherwise.
   */
  plantBrushOn(channel: PlantChannel, mode: PlantPaintMode): boolean {
    return (
      this.tool === "plants" &&
      this.plantChannel === channel &&
      this.plantMode === mode
    );
  }

  /**
   * Checks if the terrain currently has painted plants for a given channel.
   * @param channel The PlantChannel to check.
   * @returns True if plants have been painted for that channel, false otherwise.
   */
  hasPaintedPlants(channel: PlantChannel): boolean {
    return this.terrain.hasPaintedPlants(channel);
  }

  /**
   * Clears all painted plants for a specified channel on the terrain.
   * @param channel The PlantChannel whose plants should be cleared.
   */
  clearPlants(channel: PlantChannel): void {
    this.terrain.clearPlants(channel);
    this.notifyHistoryChanged();
  }
}
