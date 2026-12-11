import { ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { CaveMode, CaveToolState, ChunkToolState, MAX_CAVE_RADIUS, TerrainEditBehaviour, TerrainTool } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import { EditorService } from '@editor/services/editor.service';
import {
  BrushSettings, cachedGroundTexture, CaveDraftNode, CaveNodeKind, caveRoofOpens, draftToCave, emptyCaveDraft, exportHeightmap,
  generateRelief, GRASS_PRESETS, PlantChannel, PlantPaintMode, GrassKind, gridArea, GROUND_KINDS, GroundKind, heightField, heightmapToRaw, heightmapToRgba,
  importHeightmap, makeLayer, MAX_TERRAIN_LAYERS, removeCaveNode, setCaveNodeKind, smoothHeightmap, StampShape,
  TerrainBehaviour, TerrainGrassBehaviour, TerrainLayer, TerrainVegetationBehaviour, BiomeOptions, cloneBiomeOptions, MAX_BIOMES, ReliefFieldOptions, TerrainBiome,
} from 'omega-game-engine';
import { NgTemplateOutlet } from '@angular/common';
import { ErosionRules, stonyLayers, TerrainErosionBehaviour, TerrainOutcropsBehaviour, TerrainPebblesBehaviour } from 'omega-game-engine';
import { Subscription } from 'rxjs';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import {
  defaultHeightmapOptions, heightmapGrid, HeightmapTerrainOptions, heightmapSources, LoadedHeightmap, loadHeightmapFile,
  planHeightmapTerrain, rebuildTerrain,
} from '@editor/scene/terrain-factory';
import {
  addBiome, BIOME_COLORS, BIOME_FIELDS, biomeBar, BiomeField, biomeHasLayer, formatReliefValue, matchingReliefPreset, RELIEF_GROUPS, RELIEF_PRESETS, ReliefField,
  reliefFrom, reliefPreview, ReliefSettings, removeBiome, sameBiomes, setBiome, startingBiomes, toggleBiomeLayer, withPreset,
} from '@editor/scene/terrain-generator';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.terrain_inspector');

type Tab = 'sculpt' | 'paint' | 'layers' | 'plants' | 'caves' | 'chunks';

const GROUND_NAMES: Record<GroundKind, string> = {
  get grass() { return tr('ground.grass'); }, get dirt() { return tr('ground.dirt'); }, get rock() { return tr('ground.rock'); }, get snow() { return tr('ground.snow'); }, get sand() { return tr('ground.sand'); }, get gravel() { return tr('ground.gravel'); },
};

/** What the inspector remembers of a terrain while it is closed: its tab, brushes and the generator's unapplied numbers. */
interface InspectorMemory {
  tab: Tab;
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

const hex = (c: [number, number, number]) => '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
const fromHex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

/**
 * The terrain's own inspector: sculpt and paint tools (used in the viewport
 * by TerrainEditBehaviour), the layers and their rules, the plants (trees and
 * grass behaviours on the terrain's entity), the caves and the chunks.
 */
@Component({
  selector: 'editor-terrain-inspector',
  imports: [InpectorTogglePanel, Icon, NgTemplateOutlet],
  templateUrl: './terrain-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './terrain-inspector.scss',
})
export class TerrainInspector implements OnInit, OnDestroy {
  protected readonly tr = tr;

  @Input() terrain!: TerrainBehaviour;

  tab: Tab = 'sculpt';
  tool: TerrainTool | null = null;
  layer = 0;
  brush: BrushSettings = { radius: 10, strength: 0.5, hardness: 0.35 };
  relief: ReliefSettings = reliefFrom();
  /** The plant brush: what it does (the channel is the button pressed). */
  plantMode: PlantPaintMode = 'draw';
  plantChannel: PlantChannel = 'trees';
  /** The inspector's folded sections. */
  folded = new Set<string>(['generator']);
  /** A new chunk carries on the relief (blended into its neighbours) instead of starting flat. */
  growRelief = true;
  openLayer = -1;
  /** Terrace: the height of each step (m). */
  step = 6;
  stampShape: StampShape = 'hill';
  openKind = -1;
  readonly cave: CaveToolState;

  readonly sculptTools: { id: TerrainTool; label: string; icon: string }[] = [
    { id: 'raise', label: tr('tool.raise'), icon: '▲' },
    { id: 'lower', label: tr('tool.lower'), icon: '▼' },
    { id: 'smooth', label: tr('tool.smooth'), icon: '≈' },
    { id: 'flatten', label: tr('tool.flatten'), icon: '▬' },
    { id: 'noise', label: tr('tool.noise'), icon: '⁂' },
    { id: 'ramp', label: tr('tool.ramp'), icon: '◢' },
    { id: 'terrace', label: tr('tool.terrace'), icon: '≣' },
    { id: 'stamp', label: tr('tool.stamp'), icon: '◉' },
    { id: 'erode', label: tr('tool.erode'), icon: '☂' },
  ];
  readonly stamps: { id: StampShape; label: string }[] = [
    { id: 'hill', label: tr('stamp.hill') }, { id: 'crater', label: tr('stamp.crater') }, { id: 'plateau', label: tr('stamp.plateau') }, { id: 'volcano', label: tr('stamp.volcano') },
  ];
  readonly caveModes: { id: CaveMode; label: string }[] = [
    { id: 'create', label: tr('cave.create') }, { id: 'edit', label: tr('cave.edit') }, { id: 'pit', label: 'Pit' }, { id: 'fill', label: tr('cave.fill') },
  ];
  readonly caveKinds: { id: CaveNodeKind; label: string }[] = [
    { id: 'entrance', label: tr('cave.entrance') }, { id: 'tunnel', label: tr('cave.tunnel') }, { id: 'chamber', label: tr('cave.chamber') },
  ];
  readonly plantModes: { id: PlantPaintMode; label: string; icon: string; hint: string }[] = [
    { id: 'draw', label: tr('plant.draw'), icon: '✎', hint: tr('plant.draw_hint') },
    { id: 'erase', label: tr('plant.erase'), icon: '⌫', hint: tr('plant.erase_hint') },
    { id: 'restore', label: tr('plant.restore'), icon: '↺', hint: tr('plant.restore_hint') },
  ];
  readonly reliefGroups = RELIEF_GROUPS;
  readonly reliefPresets = RELIEF_PRESETS;
  readonly formatRelief = formatReliefValue;
  @ViewChild('preview') set previewCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.previewEl = ref?.nativeElement;
    if (this.previewEl) this.drawPreview();
  }
  private previewEl?: HTMLCanvasElement;
  @ViewChild('biomeBar') set biomeBarCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.biomeBarEl = ref?.nativeElement;
    if (this.biomeBarEl) this.schedulePreview();
  }
  @ViewChild('biomeMap') set biomeMapCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.biomeMapEl = ref?.nativeElement;
    if (this.biomeMapEl) this.schedulePreview();
  }
  private biomeBarEl?: HTMLCanvasElement;
  private biomeMapEl?: HTMLCanvasElement;

  /** Some chunk has a biome of its own (the chunk fade does something). */
  get hasChunkBiomes(): boolean {
    return this.terrain.grid.biomeOverrides().length > 0;
  }
  private previewFrame = 0;
  previewRange = '';
  readonly grassPresets = GRASS_PRESETS;
  readonly maxCaveRadius = MAX_CAVE_RADIUS;
  readonly hex = hex;
  readonly fromHex = fromHex;
  readonly grounds = GROUND_KINDS.map((k) => ({ id: k, label: GROUND_NAMES[k] }));
  readonly maxLayers = MAX_TERRAIN_LAYERS;
  private swatches = new Map<string, string>();
  private sub?: Subscription;

  constructor(private editorService: EditorService, private confirmation: ConfirmationService, private cdr: ChangeDetectorRef) {
    this.cave = { mode: 'create', draft: emptyCaveDraft(0.7, Math.floor(Math.random() * 1e6)), pitDepth: 12, changed: () => this.cdr.detectChanges() };
  }

  ngOnInit(): void {
    const source = heightmapSources.get(this.terrain);
    if (source) { this.heightmap = source.loaded; this.hmOptions = { ...source.options }; }
    const m = memory.get(this.terrain);
    if (m) {
      this.tab = m.tab;
      this.layer = Math.min(m.layer, this.layers.length - 1);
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
      if (m.biomeBrush !== null && m.biomeBrush < this.terrainBiomes.length) this.setBiomeBrush(m.biomeBrush);
    } else if (this.terrain.relief) {
      this.relief = reliefFrom(this.terrain.relief);
      this.biomes = this.terrain.relief.biomes ? cloneBiomeOptions(this.terrain.relief.biomes) : null;
    }
    this.sub = this.editorService.terrainHistoryChanged.subscribe(() => this.cdr.detectChanges());
    if (this.tab === 'chunks') { this.tool = 'chunks'; this.publish(); }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    cancelAnimationFrame(this.previewFrame);
    memory.set(this.terrain, {
      tab: this.tab, layer: this.layer, brush: { ...this.brush }, step: this.step, stampShape: this.stampShape,
      relief: { ...this.relief }, biomes: this.biomes ? cloneBiomeOptions(this.biomes) : null, growRelief: this.growRelief, plantMode: this.plantMode, folded: [...this.folded],
      openBiomes: [...this.openBiomes], biomeBrush: this.biomeBrush,
    });
    if (this.editorService.terrainTool.value?.terrain === this.terrain) this.editorService.terrainTool.next(null);
  }

  isFolded(id: string): boolean { return this.folded.has(id); }

  toggleFold(id: string): void {
    if (this.folded.has(id)) this.folded.delete(id);
    else this.folded.add(id);
  }

  get material() { return this.terrain.material; }
  get layers(): TerrainLayer[] { return this.terrain.material.layers; }
  get settings() { return this.terrain.settings; }

  setTab(tab: Tab): void {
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

  /** Tells the viewport what to do with the mouse. */
  publish(): void {
    this.editorService.terrainTool.next(this.tool ? {
      terrain: this.terrain, tool: this.tool, layer: this.layer, brush: this.brush, step: this.step, stampShape: this.stampShape, cave: this.cave,
      plants: { channel: this.plantChannel, mode: this.plantMode }, chunks: this.chunkTool,
    } : null);
  }

  setStep(e: Event): void {
    this.step = Number((e.target as HTMLInputElement).value);
    this.publish();
  }

  setStamp(shape: StampShape): void {
    this.stampShape = shape;
    this.publish();
  }

  setBrush(key: keyof BrushSettings, e: Event): void {
    this.brush[key] = Number((e.target as HTMLInputElement).value) / (key === 'radius' ? 1 : 100);
    this.publish();
  }

  pickLayer(i: number): void {
    this.layer = i;
    if (this.tool !== 'paint') this.tool = 'paint';
    this.publish();
  }

  swatch(kind: GroundKind): string {
    let url = this.swatches.get(kind);
    if (!url) {
      const t = cachedGroundTexture(kind, 64);
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(t.albedo.map((v, k) => (k % 4 === 3 ? 255 : v))), 64, 64), 0, 0);
      url = `url(${c.toDataURL()})`;
      this.swatches.set(kind, url);
    }
    return url;
  }

  undo(): void { this.terrain.undo(); }
  redo(): void { this.terrain.redo(); }
  get canUndo(): boolean { return this.terrain.history.canUndo; }
  get canRedo(): boolean { return this.terrain.history.canRedo; }

  bake(): void { this.terrain.bakeRules(); }
  clearPainting(): void { this.terrain.clearPainting(); }

  // ---- Relief generator ----

  get reliefPreset(): string | null { return matchingReliefPreset(this.relief); }
  /** The numbers differ from the relief the ground was last generated with. */
  get reliefChanged(): boolean {
    const r = this.terrain.relief;
    return !r || (Object.keys(this.relief) as (keyof ReliefSettings)[]).some((k) => r[k] !== this.relief[k]) || !sameBiomes(r.biomes, this.biomes);
  }

  setRelief(f: ReliefField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.relief = { ...this.relief, [f.key]: f.step >= 1 ? Math.round(v) : v };
    this.schedulePreview();
  }

  setSeed(e: Event): void {
    const v = Math.round(Number((e.target as HTMLInputElement).value));
    if (Number.isFinite(v)) { this.relief = { ...this.relief, seed: v }; this.schedulePreview(); }
  }

  randomSeed(): void {
    this.relief = { ...this.relief, seed: Math.floor(Math.random() * 100000) };
    this.schedulePreview();
  }

  applyReliefPreset(id: string): void {
    this.relief = withPreset(this.relief, id);
    this.schedulePreview();
  }

  /** Back to the numbers the ground was last generated with. */
  revertRelief(): void {
    this.relief = reliefFrom(this.terrain.relief);
    this.biomes = this.terrain.relief?.biomes ? cloneBiomeOptions(this.terrain.relief.biomes) : null;
    this.schedulePreview();
  }

  /** The relief's options for the engine: the generator's numbers and its biomes. */
  private reliefOptions(): ReliefFieldOptions {
    return { ...this.relief, ...(this.biomes ? { biomes: cloneBiomeOptions(this.biomes) } : {}) };
  }

  // ---- Biomes ----

  /** The generator's biomes (null while off). Saved on the terrain when generating. */
  biomes: BiomeOptions | null = null;
  readonly biomeFields = BIOME_FIELDS;
  readonly maxBiomes = MAX_BIOMES;
  readonly biomeHasLayer = biomeHasLayer;

  toggleBiomes(): void {
    this.biomes = this.biomes ? null : startingBiomes();
    this.schedulePreview();
  }

  setBiomeField(f: BiomeField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!this.biomes || !Number.isFinite(v)) return;
    this.biomes = { ...cloneBiomeOptions(this.biomes), [f.key]: v };
    this.schedulePreview();
  }

  formatBiomeField(f: BiomeField, v: number): string {
    return formatReliefValue({ ...f, key: 'scale' } as ReliefField, v);
  }

  /** Biomes shown in full (the others show one line). */
  private openBiomes = new Set<number>();

  /** The biome list folded to one line of names (kept with the inspector's other folds). */
  get biomeListOpen(): boolean {
    return !this.isFolded('biomes');
  }

  toggleBiomeList(): void {
    this.toggleFold('biomes');
  }

  isBiomeOpen(k: number): boolean {
    return this.openBiomes.has(k);
  }

  toggleBiome(k: number): void {
    const next = new Set(this.openBiomes);
    if (!next.delete(k)) next.add(k);
    this.openBiomes = next;
  }

  /** From the folded list: the list opens on that biome. */
  openBiome(k: number): void {
    if (!this.biomeListOpen) this.toggleBiomeList();
    this.openBiomes = new Set([...this.openBiomes, k]);
  }

  /** "0–35% · trees 40% · grass 60%". */
  biomeSummary(k: number): string {
    const b = this.biomes?.biomes[k];
    if (!b) return '';
    const last = k === (this.biomes?.biomes.length ?? 0) - 1;
    const range = `${(this.biomeFrom(k) * 100).toFixed(0)}–${last ? 100 : (b.upTo * 100).toFixed(0)}%`;
    return tr('biome.summary', { range: range, value1: (b.trees * 100).toFixed(0), value2: (b.grass * 100).toFixed(0) });
  }

  addBiome(): void {
    if (this.biomes) {
      this.biomes = addBiome(this.biomes);
      // The new one opens, ready to be set up.
      this.openBiomes = new Set([...this.openBiomes, this.biomes.biomes.length - 1]);
      this.schedulePreview();
    }
  }

  removeBiome(k: number): void {
    if (!this.biomes) return;
    this.openBiomes = new Set([...this.openBiomes].filter((i) => i !== k).map((i) => (i > k ? i - 1 : i)));
    this.biomes = removeBiome(this.biomes, k);
    if (this.biomeBrush !== null && this.biomeBrush >= this.biomes.biomes.length) this.biomeBrush = -1;
    this.schedulePreview();
  }

  editBiome(k: number, change: Partial<TerrainBiome>): void {
    if (!this.biomes) return;
    this.biomes = setBiome(this.biomes, k, change);
    this.schedulePreview();
  }

  setBiomeNumber(k: number, key: 'upTo' | 'trees' | 'grass', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value) / 100;
    if (Number.isFinite(v)) this.editBiome(k, { [key]: v });
  }

  biomeColor(b: TerrainBiome, k: number): string {
    return hex(b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]);
  }

  toggleBiomeLayer(k: number, layer: number): void {
    if (!this.biomes) return;
    this.biomes = toggleBiomeLayer(this.biomes, k, layer, this.layers.length);
  }

  /** Where a biome starts on the base (the end of the one before). */
  biomeFrom(k: number): number {
    return k > 0 && this.biomes ? this.biomes.biomes[k - 1].upTo : 0;
  }

  /**
   * Keeps the biomes' layers and plants on the terrain without touching the
   * heights: textures and plants follow at once. The relief's shape is only
   * for the next Generate and the chunks grown after it.
   */
  applyBiomeLooks(): void {
    const r = this.terrain.relief ?? { ...this.relief };
    this.terrain.relief = { ...r, ...(this.biomes ? { biomes: cloneBiomeOptions(this.biomes) } : { biomes: undefined }) };
    if (!this.biomes) delete this.terrain.relief.biomes;
  }

  /** Replaces every chunk's heights with the relief (one undo step) and keeps its numbers on the terrain. */
  generate(): void {
    this.terrain.beginStroke('heights');
    for (const c of this.terrain.grid.all()) this.terrain.history.save(c);
    generateRelief(this.terrain.grid, this.reliefOptions());
    // The erosion rules, when they run after Generate: the same undo step.
    const er = this.erosion;
    if (er?.afterGenerate) er.apply(undefined, true);
    this.terrain.endStroke();
    this.terrain.relief = this.reliefOptions();
    this.editorService.terrainHistoryChanged.emit();
  }

  private schedulePreview(): void {
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = requestAnimationFrame(() => this.drawPreview());
  }

  /** The relief from above over the chunks there are, as the generator would make it. */
  private drawPreview(): void {
    if (!this.terrain.grid.count) return;
    const area = gridArea(this.terrain.grid);
    const overrides = this.terrain.grid.biomeOverrides();
    const c = this.previewEl;
    if (c) {
      const p = reliefPreview(this.relief, area, c.width, this.biomes, overrides);
      c.getContext('2d')?.putImageData(new ImageData(p.rgba as Uint8ClampedArray<ArrayBuffer>, p.size, p.size), 0, 0);
      this.previewRange = tr('preview.range', { p: p.min.toFixed(0), p1: p.max.toFixed(0) });
    }
    // Next to the biome sliders: the biomes alone, so their regions and fades show.
    if (this.biomes && this.biomeMapEl) {
      const m = reliefPreview(this.relief, area, this.biomeMapEl.width, this.biomes, overrides, true);
      this.biomeMapEl.getContext('2d')?.putImageData(new ImageData(m.rgba as Uint8ClampedArray<ArrayBuffer>, m.size, m.size), 0, 0);
    }
    if (this.biomes && this.biomeBarEl) {
      const bar = biomeBar(this.biomes, this.biomeBarEl.width);
      this.biomeBarEl.getContext('2d')?.putImageData(new ImageData(bar as Uint8ClampedArray<ArrayBuffer>, this.biomeBarEl.width, 1), 0, 0);
    }
    this.cdr.detectChanges();
  }

  // ---- Layers ----

  layerChanged(textures = false): void {
    this.material.changed(textures);
  }

  setLayerNumber(l: TerrainLayer, key: 'tiling' | 'normalStrength' | 'heightBlend' | 'slopeBlend' | 'noise', e: Event): void {
    l[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setRange(l: TerrainLayer, key: 'height' | 'slope', end: 0 | 1, e: Event): void {
    l[key][end] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  setGround(l: TerrainLayer, e: Event): void {
    l.ground = (e.target as HTMLSelectElement).value as GroundKind;
    this.layerChanged(true);
  }

  setName(l: TerrainLayer, e: Event): void {
    l.name = (e.target as HTMLInputElement).value;
  }

  toggleAuto(l: TerrainLayer): void {
    l.auto = !l.auto;
    this.layerChanged();
  }

  addLayer(): void {
    if (this.layers.length >= MAX_TERRAIN_LAYERS) return;
    this.layers.push(makeLayer(tr('layer.add_name', { length: this.layers.length + 1 }), 'sand', { auto: false }));
    this.openLayer = this.layers.length - 1;
    this.layerChanged(true);
  }

  removeLayer(i: number): void {
    if (this.layers.length <= 1) return;
    this.layers.splice(i, 1);
    this.layer = Math.min(this.layer, this.layers.length - 1);
    this.openLayer = -1;
    this.layerChanged(true);
  }

  moveLayer(i: number, by: -1 | 1): void {
    const j = i + by;
    if (j < 0 || j >= this.layers.length) return;
    [this.layers[i], this.layers[j]] = [this.layers[j], this.layers[i]];
    this.openLayer = j;
    this.layerChanged(true);
  }

  setMaterialNumber(key: 'heightBlend' | 'macroVariation', e: Event): void {
    this.material[key] = Number((e.target as HTMLInputElement).value);
    this.layerChanged();
  }

  toggleTriplanar(): void {
    this.material.triplanar = !this.material.triplanar;
    this.terrain.recompile();
  }

  // ---- Plants: trees and grass behaviours on the terrain's entity ----

  get trees(): TerrainVegetationBehaviour | undefined { return this.terrain.parent?.getBehaviour(TerrainVegetationBehaviour) ?? undefined; }
  get grass(): TerrainGrassBehaviour | undefined { return this.terrain.parent?.getBehaviour(TerrainGrassBehaviour) ?? undefined; }

  toggleTrees(): void {
    const entity = this.terrain.parent;
    if (!entity) return;
    const had = this.trees;
    if (had) entity.removeBehaviour(had);
    else {
      // New trees grow only where they are painted; Auto-fill grows them over the layers.
      const t = new TerrainVegetationBehaviour(this.terrain.gl);
      t.autoFill = false;
      entity.addBehaviour(t);
    }
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event): void {
    const t = this.trees;
    if (t) t[key] = Number((e.target as HTMLInputElement).value);
  }

  // ---- Stones ----

  get pebbles(): TerrainPebblesBehaviour | undefined { return this.terrain.parent?.getBehaviour(TerrainPebblesBehaviour) ?? undefined; }

  togglePebbles(): void {
    const entity = this.terrain.parent;
    if (!entity) return;
    const had = this.pebbles;
    if (had) entity.removeBehaviour(had);
    else {
      const p = new TerrainPebblesBehaviour(this.terrain.gl);
      p.layers = stonyLayers(this.terrain);
      if (!p.layers.length) p.layers = [0];
      entity.addBehaviour(p);
    }
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  setPebbles(key: 'density' | 'radius' | 'clusters' | 'maxSlope' | 'variation' | 'seed', e: Event): void {
    const p = this.pebbles, v = Number((e.target as HTMLInputElement).value);
    if (p && Number.isFinite(v)) p[key] = v;
  }

  setPebbleSize(end: 0 | 1, e: Event): void {
    const p = this.pebbles, v = Number((e.target as HTMLInputElement).value) / 100;
    if (!p || !Number.isFinite(v)) return;
    const size: [number, number] = [...p.size];
    size[end] = v;
    if (size[0] > size[1]) size[end === 0 ? 1 : 0] = v;
    p.size = size;
  }

  setPebbleColor(e: Event): void {
    const p = this.pebbles;
    if (p) p.color = fromHex((e.target as HTMLInputElement).value);
  }

  togglePebbleLayer(i: number): void {
    const p = this.pebbles;
    if (!p) return;
    p.layers = p.layers.includes(i) ? p.layers.filter((l) => l !== i) : [...p.layers, i].sort((a, b) => a - b);
  }

  // ---- Erosion rules ----

  get erosion(): TerrainErosionBehaviour | undefined { return this.terrain.parent?.getBehaviour(TerrainErosionBehaviour) ?? undefined; }
  eroding = false;

  toggleErosion(): void {
    const entity = this.terrain.parent;
    if (!entity) return;
    const had = this.erosion;
    if (had) entity.removeBehaviour(had);
    else entity.addBehaviour(new TerrainErosionBehaviour(this.terrain.gl));
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  setErosion(key: 'drops' | 'strength' | 'thermal' | 'talus' | 'fade' | 'seed', e: Event): void {
    const er = this.erosion, v = Number((e.target as HTMLInputElement).value);
    if (er && Number.isFinite(v)) er.rules = { ...er.rules, [key]: v };
  }

  /** One end of a band (slope or heights), keeping it in order. */
  setErosionBand(key: 'slope' | 'heights', end: 0 | 1, e: Event): void {
    const er = this.erosion, v = Number((e.target as HTMLInputElement).value);
    if (!er || !Number.isFinite(v)) return;
    const pair: [number, number] = [...er.rules[key]];
    pair[end] = v;
    if (pair[0] > pair[1]) pair[end === 0 ? 1 : 0] = v;
    er.rules = { ...er.rules, [key]: pair };
  }

  /** The height band's ends as shown: "any" past ±5000 m. */
  erosionHeightLabel(v: number): string {
    return Math.abs(v) >= 5000 ? 'any' : `${Math.round(v)} m`;
  }

  toggleErosionList(key: 'layers' | 'biomes', i: number): void {
    const er = this.erosion;
    if (!er) return;
    const list: number[] = er.rules[key];
    er.rules = { ...er.rules, [key]: list.includes(i) ? list.filter((v) => v !== i) : [...list, i].sort((a, b) => a - b) } as ErosionRules;
  }

  toggleErosionFlag(key: 'afterGenerate' | 'onGrow'): void {
    const er = this.erosion;
    if (er) er[key] = !er[key];
  }

  /** Erodes the whole terrain by the rules now (one undo step). The heavy part runs after the button shows it is busy. */
  erodeNow(): void {
    const er = this.erosion;
    if (!er || this.eroding) return;
    this.eroding = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      try { er.apply(); } finally {
        this.eroding = false;
        this.editorService.terrainHistoryChanged.emit();
        this.cdr.detectChanges();
      }
    }, 30);
  }

  // ---- Rock outcrops ----

  get outcrops(): TerrainOutcropsBehaviour | undefined { return this.terrain.parent?.getBehaviour(TerrainOutcropsBehaviour) ?? undefined; }

  toggleOutcrops(): void {
    const entity = this.terrain.parent;
    if (!entity) return;
    const had = this.outcrops;
    if (had) entity.removeBehaviour(had);
    else entity.addBehaviour(new TerrainOutcropsBehaviour(this.terrain.gl));
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event): void {
    const o = this.outcrops, v = Number((e.target as HTMLInputElement).value);
    if (o && Number.isFinite(v)) o[key] = v;
  }

  /** One end of a pair (size or slope), keeping the pair in order. */
  setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event): void {
    const o = this.outcrops, v = Number((e.target as HTMLInputElement).value);
    if (!o || !Number.isFinite(v)) return;
    const pair: [number, number] = [...o[key]];
    pair[end] = v;
    if (pair[0] > pair[1]) pair[end === 0 ? 1 : 0] = v;
    o[key] = pair;
  }

  toggleOutcropLayer(i: number): void {
    const o = this.outcrops;
    if (!o) return;
    o.layers = o.layers.includes(i) ? o.layers.filter((l) => l !== i) : [...o.layers, i].sort((a, b) => a - b);
  }

  toggleOutcropTextures(): void {
    const o = this.outcrops;
    if (o) o.terrainTextures = !o.terrainTextures;
  }

  setOutcropColor(e: Event): void {
    const o = this.outcrops;
    if (o) o.color = fromHex((e.target as HTMLInputElement).value);
  }

  toggleGrass(): void {
    const entity = this.terrain.parent;
    if (!entity) return;
    const had = this.grass;
    if (had) { entity.removeBehaviour(had); this.openKind = -1; }
    else {
      const g = new TerrainGrassBehaviour(this.terrain.gl);
      g.kinds = [structuredClone(GRASS_PRESETS[0])];
      g.autoFill = false;
      entity.addBehaviour(g);
    }
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  /** The behaviour that grows a plant channel (trees, grass, stones or outcrops). */
  private plantsOf(channel: PlantChannel): { autoFill: boolean } | undefined {
    switch (channel) {
      case 'trees': return this.trees;
      case 'grass': return this.grass;
      case 'stones': return this.pebbles;
      case 'rocks': return this.outcrops;
    }
  }

  /** Whether a plant channel also grows over the layers by itself, besides where it is painted. */
  autoFillOn(channel: PlantChannel): boolean {
    return this.plantsOf(channel)?.autoFill ?? false;
  }

  toggleAutoFill(channel: PlantChannel): void {
    const b = this.plantsOf(channel);
    if (b) b.autoFill = !b.autoFill;
  }

  /** What a plant channel is called in the brush's hints. */
  plantName(channel: PlantChannel): string {
    return { trees: tr('plant.trees'), grass: tr('ground.grass'), stones: tr('plant.stones'), rocks: tr('plant.outcrops') }[channel];
  }

  /** Turns the plant brush on for trees or grass in a mode (or off, pressed again). */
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

  hasPainted(channel: PlantChannel): boolean { return this.terrain.hasPaintedPlants(channel); }

  clearPlants(channel: PlantChannel): void {
    this.terrain.clearPlants(channel);
    this.editorService.terrainHistoryChanged.emit();
  }

  setGrass(key: 'density' | 'radius' | 'patches', e: Event): void {
    const g = this.grass;
    if (g) g[key] = Number((e.target as HTMLInputElement).value);
  }

  addGrassKind(preset: GrassKind): void {
    const g = this.grass;
    if (!g) return;
    g.kinds = [...g.kinds, structuredClone(preset)];
    this.openKind = g.kinds.length - 1;
  }

  removeGrassKind(i: number): void {
    const g = this.grass;
    if (!g || g.kinds.length <= 1) return;
    g.kinds = g.kinds.filter((_, k) => k !== i);
    this.openKind = -1;
  }

  setKindNumber(i: number, key: 'height' | 'width' | 'weight' | 'tipAmount', e: Event): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    g.kinds[i] = { ...g.kinds[i], [key]: Number((e.target as HTMLInputElement).value) };
    g.kinds = [...g.kinds];
  }

  setKindColor(i: number, key: 'color' | 'tipColor', e: Event): void {
    const g = this.grass;
    if (!g?.kinds[i]) return;
    g.kinds[i] = { ...g.kinds[i], [key]: fromHex((e.target as HTMLInputElement).value) };
    g.kinds = [...g.kinds];
  }

  setKindName(i: number, e: Event): void {
    const g = this.grass;
    if (g?.kinds[i]) g.kinds[i] = { ...g.kinds[i], name: (e.target as HTMLInputElement).value };
  }

  // ---- Caves ----

  get caveNode(): CaveDraftNode | undefined { return this.cave.draft.nodes[this.cave.draft.selected]; }
  get caveDrawing(): boolean { return this.tool === 'cave' && (this.cave.mode === 'create' || this.cave.mode === 'edit'); }
  get caveRoofOpens(): boolean { const n = this.caveNode; return !!n && caveRoofOpens(n); }
  get caveLinks(): number { return this.cave.draft.links.filter((l) => l.to === this.cave.draft.selected).length; }

  setCaveMode(mode: CaveMode): void {
    const same = this.tool === 'cave' && this.cave.mode === mode;
    this.cave.mode = mode;
    this.resetDraft();
    this.tool = same ? null : 'cave';
    this.publish();
  }

  setCaveKind(kind: CaveNodeKind): void {
    setCaveNodeKind(this.cave.draft, this.cave.draft.selected, kind);
  }

  setCaveNode(key: 'r' | 'depth', e: Event): void {
    const n = this.caveNode;
    if (n) n[key] = Number((e.target as HTMLInputElement).value);
  }

  setCaveRough(e: Event): void {
    this.cave.draft.rough = Number((e.target as HTMLInputElement).value) / 100;
  }

  setPitDepth(e: Event): void {
    this.cave.pitDepth = Number((e.target as HTMLInputElement).value);
  }

  deleteCaveNode(): void {
    removeCaveNode(this.cave.draft, this.cave.draft.selected);
  }

  /** Digs the draft (joining the caves it links to), as one undo step, and starts a new one. */
  applyCave(): void {
    if (!this.cave.draft.nodes.length) return;
    const { cave, replaces } = draftToCave(this.cave.draft, TerrainEditBehaviour.caveSpace(this.terrain));
    this.terrain.applyCave(cave, replaces);
    this.resetDraft();
  }

  resetDraft(): void {
    this.cave.draft = emptyCaveDraft(this.cave.draft.rough, Math.floor(Math.random() * 1e6));
  }

  // ---- Chunks ----

  /** What the viewport's chunk tool shares with the grid: the cell pointed at here, and how to add one. */
  readonly chunkTool: ChunkToolState = {
    hover: null,
    add: (cx, cz) => this.cellClicked({ cx, cz, state: 'free' }),
    paintBiome: null,
  };

  /** The biome a click gives a chunk: null off, -1 back to the base's. */
  biomeBrush: number | null = null;

  /** The biomes the terrain was generated with (what chunks can be given). */
  get terrainBiomes(): TerrainBiome[] {
    return this.terrain.relief?.biomes?.biomes ?? [];
  }

  setBiomeBrush(k: number | null): void {
    this.biomeBrush = this.biomeBrush === k ? null : k;
    this.chunkTool.paintBiome = this.biomeBrush === null ? null : (cx, cz) => this.paintChunkBiome(cx, cz);
  }

  paintChunkBiome(cx: number, cz: number): void {
    if (this.biomeBrush === null || !this.terrain.grid.get(cx, cz)) return;
    this.terrain.setChunkBiome(cx, cz, this.biomeBrush);
    this.terrain.refreshBiomes();
    this.cdr.detectChanges();
  }

  /** A chunk's own biome colour in the grid ('' for none). */
  cellBiomeColor(cx: number, cz: number): string {
    const c = this.terrain.grid.get(cx, cz);
    const b = c && c.biome >= 0 ? this.terrainBiomes[c.biome] : undefined;
    return b ? this.biomeColor(b, c!.biome) : '';
  }

  hoverCell(c: { cx: number; cz: number; state: string } | null): void {
    this.chunkTool.hover = c && c.state === 'free' ? { cx: c.cx, cz: c.cz } : null;
  }

  /** The cells around and under the chunks, as rows for the grid view. */
  get cells(): { cx: number; cz: number; state: 'chunk' | 'free' | 'empty' }[][] {
    const all = this.terrain.grid.all();
    if (!all.length) return [[{ cx: 0, cz: 0, state: 'free' }]];
    const xs = all.map((c) => c.cx), zs = all.map((c) => c.cz);
    const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, z0 = Math.min(...zs) - 1, z1 = Math.max(...zs) + 1;
    const free = new Set(this.terrain.grid.freeNeighbours().map(([x, z]) => `${x},${z}`));
    const rows = [];
    for (let z = z0; z <= z1; z++) {
      const row = [];
      for (let x = x0; x <= x1; x++) {
        row.push({ cx: x, cz: z, state: (this.terrain.grid.get(x, z) ? 'chunk' : free.has(`${x},${z}`) ? 'free' : 'empty') as 'chunk' | 'free' | 'empty' });
      }
      rows.push(row);
    }
    return rows;
  }

  cellClicked(cell: { cx: number; cz: number; state: string }): void {
    if (this.biomeBrush !== null && cell.state === 'chunk') { this.paintChunkBiome(cell.cx, cell.cz); return; }
    if (cell.state === 'free') {
      if (this.growRelief && this.terrain.grid.count) {
        // The relief as generated, over the chunks there are now: the new chunk meets its neighbours.
        // The relief the ground was generated with, so the new chunk matches it.
        const grown = this.terrain.growChunk(cell.cx, cell.cz, heightField(this.terrain.relief ?? this.reliefOptions(), gridArea(this.terrain.grid), null, this.terrain.grid.biomeOverrides()));
        // The erosion rules on each new chunk, when asked (fading out towards its neighbours).
        const er = this.erosion;
        if (er?.onGrow) er.apply([grown]);
      } else this.terrain.addChunk(cell.cx, cell.cz);
      return;
    }
    if (cell.state !== 'chunk' || this.terrain.grid.count <= 1) return;
    this.confirmation.confirm({
      title: tr('dialog.delete_chunk_title'),
      message: tr('dialog.delete_chunk_message', { cx: cell.cx, cz: cell.cz }),
      confirmText: tr('dialog.delete_confirm'), cancelText: tr('dialog.delete_cancel'),
    }).subscribe((ok) => { if (ok) { this.terrain.history.clear(); this.terrain.removeChunk(cell.cx, cell.cz); } });
  }

  // ---- Heightmaps ----

  exportPng(): void {
    const map = exportHeightmap(this.terrain.grid);
    if (!map) return;
    const c = document.createElement('canvas');
    c.width = map.width; c.height = map.height;
    c.getContext('2d')!.putImageData(new ImageData(heightmapToRgba(map) as Uint8ClampedArray<ArrayBuffer>, map.width, map.height), 0, 0);
    c.toBlob((b) => b && this.download(b, 'terrain.png'));
  }

  exportRaw(): void {
    const map = exportHeightmap(this.terrain.grid);
    if (map) this.download(new Blob([heightmapToRaw(map) as BlobPart]), `terrain-${map.width}x${map.height}.r16`);
  }

  /** The heightmap chosen in the inspector, and how it becomes a terrain. */
  heightmap?: LoadedHeightmap;
  hmOptions: HeightmapTerrainOptions = { width: 512, minHeight: 0, maxHeight: 100, smooth: true };
  hmError = '';

  get hmPlan() {
    return this.heightmap ? planHeightmapTerrain(this.heightmap.map, this.hmOptions) : null;
  }

  async loadHeightmap(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      this.heightmap = await loadHeightmapFile(file);
      this.hmOptions = defaultHeightmapOptions(this.heightmap);
      this.hmError = '';
    } catch (err) {
      this.heightmap = undefined;
      this.hmError = tr('error.heightmap_read_fail');
      console.error('[terrain] The heightmap could not be read.', err);
    }
    this.cdr.detectChanges();
  }

  setHm(key: 'width' | 'minHeight' | 'maxHeight', e: Event): void {
    this.hmOptions = { ...this.hmOptions, [key]: Number((e.target as HTMLInputElement).value) };
  }

  toggleHmSmooth(): void {
    this.hmOptions = { ...this.hmOptions, smooth: !this.hmOptions.smooth };
  }

  /** New blocks sized to the image: replaces the ground, its caves and the undo history. */
  createFromHeightmap(): void {
    const loaded = this.heightmap;
    if (!loaded) return;
    this.confirmation.confirm({
      title: tr('dialog.create_terrain_title'),
      message: tr('dialog.create_terrain_message'),
      confirmText: tr('cave.create'), cancelText: tr('dialog.delete_cancel'),
    }).subscribe((ok) => {
      if (!ok) return;
      const options = { ...this.hmOptions };
      rebuildTerrain(this.terrain, heightmapGrid(loaded, options));
      heightmapSources.set(this.terrain, { loaded, options });
      this.editorService.onSceneUpdated.emit(this.editorService.scene);
      this.cdr.detectChanges();
    });
  }

  /** Stretches the image over the blocks there are, within the terrain's height range (one undo step). */
  applyHeightmap(): void {
    const loaded = this.heightmap;
    if (!loaded) return;
    this.terrain.beginStroke('heights');
    for (const c of this.terrain.grid.all()) this.terrain.history.save(c);
    importHeightmap(this.terrain.grid, this.hmOptions.smooth ? smoothHeightmap(loaded.map) : loaded.map);
    this.terrain.endStroke();
  }

  private download(blob: Blob, name: string): void {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}
