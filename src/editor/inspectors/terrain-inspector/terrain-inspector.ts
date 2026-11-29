import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { CaveMode, CaveToolState, MAX_CAVE_RADIUS, TerrainEditBehaviour, TerrainTool } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import { EditorService } from '@editor/services/editor.service';
import {
  BrushSettings, cachedGroundTexture, CaveDraftNode, CaveNodeKind, caveRoofOpens, draftToCave, emptyCaveDraft, exportHeightmap,
  generateRelief, GRASS_PRESETS, GrassKind, gridArea, GROUND_KINDS, GroundKind, heightField, heightmapToRaw, heightmapToRgba,
  importHeightmap, makeLayer, MAX_TERRAIN_LAYERS, removeCaveNode, setCaveNodeKind, smoothHeightmap, StampShape,
  TerrainBehaviour, TerrainGrassBehaviour, TerrainLayer, TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { Subscription } from 'rxjs';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import {
  defaultHeightmapOptions, heightmapGrid, HeightmapTerrainOptions, heightmapSources, LoadedHeightmap, loadHeightmapFile,
  planHeightmapTerrain, rebuildTerrain,
} from '@editor/scene/terrain-factory';

type Tab = 'sculpt' | 'paint' | 'layers' | 'plants' | 'caves' | 'chunks';

const GROUND_NAMES: Record<GroundKind, string> = {
  grass: 'Relva', dirt: 'Terra', rock: 'Rocha', snow: 'Neve', sand: 'Areia', gravel: 'Gravilha',
};

const hex = (c: [number, number, number]) => '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
const fromHex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

/**
 * The terrain's own inspector: sculpt and paint tools (used in the viewport
 * by TerrainEditBehaviour), the layers and their rules, the plants (trees and
 * grass behaviours on the terrain's entity), the caves and the chunks.
 */
@Component({
  selector: 'editor-terrain-inspector',
  imports: [InpectorTogglePanel, Icon],
  templateUrl: './terrain-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './terrain-inspector.scss',
})
export class TerrainInspector implements OnInit, OnDestroy {
  @Input() terrain!: TerrainBehaviour;

  tab: Tab = 'sculpt';
  tool: TerrainTool | null = null;
  layer = 0;
  brush: BrushSettings = { radius: 10, strength: 0.5, hardness: 0.35 };
  relief = { seed: 1, amplitude: 60, scale: 256, ridges: 0.3, warp: 0, island: 0 };
  /** A new chunk carries on the relief (blended into its neighbours) instead of starting flat. */
  growRelief = true;
  openLayer = -1;
  /** Socalcos: the height of each step (m). */
  step = 6;
  stampShape: StampShape = 'hill';
  openKind = -1;
  readonly cave: CaveToolState;

  readonly sculptTools: { id: TerrainTool; label: string; icon: string }[] = [
    { id: 'raise', label: 'Subir', icon: '▲' },
    { id: 'lower', label: 'Baixar', icon: '▼' },
    { id: 'smooth', label: 'Alisar', icon: '≈' },
    { id: 'flatten', label: 'Aplanar', icon: '▬' },
    { id: 'noise', label: 'Ruído', icon: '⁂' },
    { id: 'ramp', label: 'Rampa', icon: '◢' },
    { id: 'terrace', label: 'Socalcos', icon: '≣' },
    { id: 'stamp', label: 'Carimbo', icon: '◉' },
    { id: 'erode', label: 'Erosão', icon: '☂' },
  ];
  readonly stamps: { id: StampShape; label: string }[] = [
    { id: 'hill', label: 'Monte' }, { id: 'crater', label: 'Cratera' }, { id: 'plateau', label: 'Planalto' }, { id: 'volcano', label: 'Vulcão' },
  ];
  readonly caveModes: { id: CaveMode; label: string }[] = [
    { id: 'create', label: 'Criar' }, { id: 'edit', label: 'Editar' }, { id: 'pit', label: 'Poço' }, { id: 'fill', label: 'Tapar' },
  ];
  readonly caveKinds: { id: CaveNodeKind; label: string }[] = [
    { id: 'entrance', label: 'Entrada' }, { id: 'tunnel', label: 'Túnel' }, { id: 'chamber', label: 'Câmara' },
  ];
  readonly grassPresets = GRASS_PRESETS;
  readonly maxCaveRadius = MAX_CAVE_RADIUS;
  readonly hex = hex;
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
    this.sub = this.editorService.terrainHistoryChanged.subscribe(() => this.cdr.detectChanges());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.editorService.terrainTool.value?.terrain === this.terrain) this.editorService.terrainTool.next(null);
  }

  get material() { return this.terrain.material; }
  get layers(): TerrainLayer[] { return this.terrain.material.layers; }
  get settings() { return this.terrain.settings; }

  setTab(tab: Tab): void {
    this.tab = tab;
    this.tool = null;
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

  setRelief(key: keyof TerrainInspector['relief'], e: Event): void {
    this.relief[key] = Number((e.target as HTMLInputElement).value);
  }

  /** The relief's options for the engine. */
  private reliefOptions() {
    return { ...this.relief, sharpness: 1.4 };
  }

  generate(): void {
    this.confirmation.confirm({
      title: 'Gerar relevo',
      message: 'Isto substitui as alturas de todos os blocos.',
      confirmText: 'Gerar', cancelText: 'Cancelar',
    }).subscribe((ok) => {
      if (!ok) return;
      this.terrain.beginStroke('heights');
      for (const c of this.terrain.grid.all()) this.terrain.history.save(c);
      generateRelief(this.terrain.grid, this.reliefOptions());
      this.terrain.endStroke();
    });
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
    this.layers.push(makeLayer(`Camada ${this.layers.length + 1}`, 'sand', { auto: false }));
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
    else entity.addBehaviour(new TerrainVegetationBehaviour(this.terrain.gl));
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  setTrees(key: 'density' | 'woods' | 'open' | 'seed', e: Event): void {
    const t = this.trees;
    if (t) t[key] = Number((e.target as HTMLInputElement).value);
  }

  toggleGrass(): void {
    const entity = this.terrain.parent;
    if (!entity) return;
    const had = this.grass;
    if (had) { entity.removeBehaviour(had); this.openKind = -1; }
    else {
      const g = new TerrainGrassBehaviour(this.terrain.gl);
      g.kinds = [structuredClone(GRASS_PRESETS[0])];
      entity.addBehaviour(g);
    }
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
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
    if (cell.state === 'free') {
      if (this.growRelief && this.terrain.grid.count) {
        // The relief as generated, over the chunks there are now: the new chunk meets its neighbours.
        this.terrain.growChunk(cell.cx, cell.cz, heightField(this.reliefOptions(), gridArea(this.terrain.grid)));
      } else this.terrain.addChunk(cell.cx, cell.cz);
      return;
    }
    if (cell.state !== 'chunk' || this.terrain.grid.count <= 1) return;
    this.confirmation.confirm({
      title: 'Apagar bloco',
      message: `Apagar o bloco ${cell.cx}, ${cell.cz}? Não se pode anular.`,
      confirmText: 'Apagar', cancelText: 'Cancelar',
    }).subscribe((ok) => { if (ok) { this.terrain.history.clear(); this.terrain.removeChunk(cell.cx, cell.cz); } });
  }

  // ---- Heightmaps ----

  exportPng(): void {
    const map = exportHeightmap(this.terrain.grid);
    if (!map) return;
    const c = document.createElement('canvas');
    c.width = map.width; c.height = map.height;
    c.getContext('2d')!.putImageData(new ImageData(heightmapToRgba(map) as Uint8ClampedArray<ArrayBuffer>, map.width, map.height), 0, 0);
    c.toBlob((b) => b && this.download(b, 'terreno.png'));
  }

  exportRaw(): void {
    const map = exportHeightmap(this.terrain.grid);
    if (map) this.download(new Blob([heightmapToRaw(map) as BlobPart]), `terreno-${map.width}x${map.height}.r16`);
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
      this.hmError = 'Não foi possível ler o ficheiro.';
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
      title: 'Criar terreno',
      message: 'Isto substitui todos os blocos (e as grutas) pelos da imagem. Não se pode anular.',
      confirmText: 'Criar', cancelText: 'Cancelar',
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
