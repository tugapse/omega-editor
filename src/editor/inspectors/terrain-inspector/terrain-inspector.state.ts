import { inject, Injectable } from '@angular/core';
import { CaveToolState, ChunkToolState, TerrainTool } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import { HeightmapTerrainOptions, heightmapSources, LoadedHeightmap } from '@editor/scene/terrain-factory';
import { BIOME_COLORS, reliefFrom, ReliefSettings, sameBiomes } from '@editor/scene/terrain-generator';
import { EditorResourceLoader } from '@editor/services/editor-resource-loader.service';
import { EditorService } from '@editor/services/editor.service';
import {
  BiomeOptions, BrushSettings, cloneBiomeOptions, emptyCaveDraft, gridArea, GroundKind, heightField,
  PlantChannel, PlantPaintMode, ReliefFieldOptions, StampShape, TerrainBehaviour, TerrainBiome,
  TerrainErosionBehaviour, TerrainGrassBehaviour, TerrainLayer, TerrainOutcropsBehaviour,
  TerrainPebblesBehaviour, TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { Subject, Subscription } from 'rxjs';
import { hex, renderGroundSwatch, TerrainTab } from './terrain-inspector.utils';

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
  folded: string[];
  /** The biomes shown in full. */
  openBiomes: number[];
  /** The biome a click gives a chunk (Chunks tab). */
  biomeBrush: number | null;
}

const memory = new WeakMap<TerrainBehaviour, InspectorMemory>();

/**
 * Component-scoped state and viewport bridge shared by TerrainInspector and its internal tabs.
 * Provided on TerrainInspector so each inspector instance owns its own state while persisting
 * per-terrain UI memory in a module-level WeakMap.
 */
@Injectable()
export class TerrainInspectorStateService {
  terrain!: TerrainBehaviour;

  tab: TerrainTab = 'sculpt';
  tool: TerrainTool | null = null;
  layer = 0;
  brush: BrushSettings = { radius: 10, strength: 0.5, hardness: 0.35 };
  relief: ReliefSettings = reliefFrom();
  biomes: BiomeOptions | null = null;
  plantMode: PlantPaintMode = 'draw';
  plantChannel: PlantChannel = 'trees';
  folded = new Set<string>(['generator']);
  openBiomes = new Set<number>();
  growRelief = true;
  step = 6;
  stampShape: StampShape = 'hill';
  biomeBrush: number | null = null;

  /** Loaded heightmap state kept across tab switches within the same inspector session. */
  heightmap?: LoadedHeightmap;
  hmOptions: HeightmapTerrainOptions = { width: 512, minHeight: 0, maxHeight: 100, smooth: true };
  hmError = '';

  cave!: CaveToolState;
  readonly chunkTool: ChunkToolState = {
    hover: null,
    add: (cx, cz) => this.addOrGrowChunk(cx, cz),
    paintBiome: null,
  };

  /** Emits whenever relief or biome settings change and preview canvases should redraw. */
  readonly previewChanged$ = new Subject<void>();

  private swatches = new Map<string, string>();
  private historySub?: Subscription;
  private onChanged: () => void = () => {};
  private readonly resourceLoader = inject(EditorResourceLoader, { optional: true });

  constructor(private readonly editorService: EditorService) {}

  init(terrain: TerrainBehaviour, onChanged: () => void): void {
    this.terrain = terrain;
    this.onChanged = onChanged;
    this.cave = {
      mode: 'create',
      draft: emptyCaveDraft(0.7, Math.floor(Math.random() * 1e6)),
      pitDepth: 12,
      changed: () => this.onChanged(),
    };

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
      this.biomes = m.biomes ? cloneBiomeOptions(m.biomes) : null;
      this.growRelief = m.growRelief;
      this.plantMode = m.plantMode;
      this.folded = new Set(m.folded);
      const count = this.biomes?.biomes.length ?? 0;
      this.openBiomes = new Set(m.openBiomes.filter((k) => k < count));
      if (m.biomeBrush !== null && m.biomeBrush < this.terrainBiomes.length) {
        this.setBiomeBrush(m.biomeBrush);
      }
    } else if (this.terrain.relief) {
      this.relief = reliefFrom(this.terrain.relief);
      this.biomes = this.terrain.relief.biomes ? cloneBiomeOptions(this.terrain.relief.biomes) : null;
    }

    this.historySub = this.editorService.terrainHistoryChanged.subscribe(() => this.onChanged());
    if (this.tab === 'chunks') {
      this.tool = 'chunks';
      this.publish();
    }
  }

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
        biomes: this.biomes ? cloneBiomeOptions(this.biomes) : null,
        growRelief: this.growRelief,
        plantMode: this.plantMode,
        folded: [...this.folded],
        openBiomes: [...this.openBiomes],
        biomeBrush: this.biomeBrush,
      });
      if (this.editorService.terrainTool.value?.terrain === this.terrain) {
        this.editorService.terrainTool.next(null);
      }
    }
  }

  // ---- Getters ----

  get material() { return this.terrain.material; }
  get layers(): TerrainLayer[] { return this.terrain.material.layers; }
  get settings() { return this.terrain.settings; }
  get canUndo(): boolean { return this.terrain.history.canUndo; }
  get canRedo(): boolean { return this.terrain.history.canRedo; }

  get trees(): TerrainVegetationBehaviour | undefined {
    return this.terrain.parent?.getBehaviour(TerrainVegetationBehaviour) ?? undefined;
  }

  get grass(): TerrainGrassBehaviour | undefined {
    return this.terrain.parent?.getBehaviour(TerrainGrassBehaviour) ?? undefined;
  }

  get pebbles(): TerrainPebblesBehaviour | undefined {
    return this.terrain.parent?.getBehaviour(TerrainPebblesBehaviour) ?? undefined;
  }

  get outcrops(): TerrainOutcropsBehaviour | undefined {
    return this.terrain.parent?.getBehaviour(TerrainOutcropsBehaviour) ?? undefined;
  }

  get erosion(): TerrainErosionBehaviour | undefined {
    return this.terrain.parent?.getBehaviour(TerrainErosionBehaviour) ?? undefined;
  }

  /** The biomes the terrain was generated with (what chunks can be given). */
  get terrainBiomes(): TerrainBiome[] {
    return this.terrain.relief?.biomes?.biomes ?? [];
  }

  /** Some chunk has a biome of its own (the chunk fade does something). */
  get hasChunkBiomes(): boolean {
    return this.terrain.grid.biomeOverrides().length > 0;
  }

  /** The numbers differ from the relief the ground was last generated with. */
  get reliefChanged(): boolean {
    const r = this.terrain.relief;
    return !r
      || (Object.keys(this.relief) as (keyof ReliefSettings)[]).some((k) => r[k] !== this.relief[k])
      || !sameBiomes(r.biomes, this.biomes);
  }

  // ---- Fold state ----

  isFolded(id: string): boolean {
    return this.folded.has(id);
  }

  setFolded(id: string, folded: boolean): void {
    if (folded) this.folded.add(id);
    else this.folded.delete(id);
  }

  toggleFold(id: string): void {
    this.setFolded(id, !this.folded.has(id));
  }

  // ---- Tabs & Viewport tool ----

  setTab(tab: TerrainTab): void {
    this.tab = tab;
    // The Chunks tab shows where chunks can go in the viewport, and adds them from there.
    this.tool = tab === 'chunks' ? 'chunks' : null;
    this.chunkTool.hover = null;
    this.publish();
  }

  setTool(tool: TerrainTool | null): void {
    this.tool = this.tool === tool ? null : tool;
    this.publish();
  }

  setBrushValue(key: keyof BrushSettings, value: number): void {
    this.brush[key] = value;
    this.publish();
  }

  /** Tells the viewport what to do with the mouse. */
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
            plants: { channel: this.plantChannel, mode: this.plantMode },
            chunks: this.chunkTool,
          }
        : null,
    );
  }

  // ---- History & Scene notifications ----

  undo(): void { this.terrain.undo(); }
  redo(): void { this.terrain.redo(); }

  notifyHistoryChanged(): void {
    this.editorService.terrainHistoryChanged.emit();
  }

  notifySceneUpdated(): void {
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  requestPreview(): void {
    this.previewChanged$.next();
  }

  // ---- Relief & Biomes helpers ----

  /** The relief's options for the engine: the generator's numbers and its biomes. */
  reliefOptions(): ReliefFieldOptions {
    return { ...this.relief, ...(this.biomes ? { biomes: cloneBiomeOptions(this.biomes) } : {}) };
  }

  biomeColor(b: TerrainBiome, k: number): string {
    return hex(b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]);
  }

  // ---- Chunks helpers (shared with viewport ChunkToolState) ----

  setBiomeBrush(k: number | null): void {
    this.biomeBrush = this.biomeBrush === k ? null : k;
    this.chunkTool.paintBiome = this.biomeBrush === null ? null : (cx, cz) => this.paintChunkBiome(cx, cz);
  }

  paintChunkBiome(cx: number, cz: number): void {
    if (this.biomeBrush === null || !this.terrain.grid.get(cx, cz)) return;
    this.terrain.setChunkBiome(cx, cz, this.biomeBrush);
    this.terrain.refreshBiomes();
    this.onChanged();
  }

  addOrGrowChunk(cx: number, cz: number): void {
    if (this.growRelief && this.terrain.grid.count) {
      const grown = this.terrain.growChunk(
        cx,
        cz,
        heightField(this.terrain.relief ?? this.reliefOptions(), gridArea(this.terrain.grid), null, this.terrain.grid.biomeOverrides()),
      );
      const er = this.erosion;
      if (er?.onGrow) er.apply([grown]);
    } else {
      this.terrain.addChunk(cx, cz);
    }
  }

  // ---- Swatches ----

  swatch(kind: GroundKind): string {
    let url = this.swatches.get(kind);
    if (!url) {
      url = renderGroundSwatch(kind);
      this.swatches.set(kind, url);
    }
    return url;
  }

  /** Swatch CSS background-image for a layer: custom albedo preview when loaded, else procedural ground. */
  layerSwatch(layer: TerrainLayer): string {
    const preview = layer.albedoUri ? this.resourceLoader?.previewUrl(layer.albedoUri) : null;
    return preview ? `url(${preview})` : this.swatch(layer.ground);
  }

  // ---- Plant brush helpers ----

  plantsOf(channel: PlantChannel): { autoFill: boolean } | undefined {
    switch (channel) {
      case 'trees': return this.trees;
      case 'grass': return this.grass;
      case 'stones': return this.pebbles;
      case 'rocks': return this.outcrops;
    }
  }

  autoFillOn(channel: PlantChannel): boolean {
    return this.plantsOf(channel)?.autoFill ?? false;
  }

  toggleAutoFill(channel: PlantChannel): void {
    const b = this.plantsOf(channel);
    if (b) b.autoFill = !b.autoFill;
  }

  setPlantBrush(channel: PlantChannel, mode: PlantPaintMode): void {
    const same = this.tool === 'plants' && this.plantChannel === channel && this.plantMode === mode;
    this.plantChannel = channel;
    this.plantMode = mode;
    this.tool = same ? null : 'plants';
    this.publish();
  }

  plantBrushOn(channel: PlantChannel, mode: PlantPaintMode): boolean {
    return this.tool === 'plants' && this.plantChannel === channel && this.plantMode === mode;
  }

  hasPaintedPlants(channel: PlantChannel): boolean {
    return this.terrain.hasPaintedPlants(channel);
  }

  clearPlants(channel: PlantChannel): void {
    this.terrain.clearPlants(channel);
    this.notifyHistoryChanged();
  }
}
