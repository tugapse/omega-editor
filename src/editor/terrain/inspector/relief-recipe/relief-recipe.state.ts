import { Injectable, inject } from "@angular/core";
import { Subject } from "rxjs";
import { TerrainBehaviour, Heightmaps } from "omega-game-engine";
import { EditorStateService } from "@editor/core/editor-state.service";
import { DocumentError, BlobArrays } from "@editor/assets/documents/editor-document";
import {
  LayerShape,
  ReliefLayer,
  ReliefRecipe,
  ShapeKind,
} from "@editor/terrain/relief/layers/layer-types";
import { NO_SHAPE_TOOL, TerrainInspectorStateService } from "../terrain-inspector.state";
import { ShapeToolState } from "@editor/terrain/tools/terrain-edit.behaviour";
import { } from "omega-game-engine";
import { tr } from "../terrain-labels";
import { RecipeFile, ReliefRecipeFilesService } from "./relief-recipe-files.service";
import { PaintedMap } from "@editor/terrain/relief/layers/painted-map";
import { RecipeEditor } from "@editor/terrain/relief/layers/recipe-editor";
import { ValleyRecipe } from "@editor/terrain/relief/layers/valley-recipe";
import { LayersJob } from "@editor/terrain/jobs/layers-job";

/** What the inspector keeps of a terrain's recipe while the editor is open. */
interface RecipeMemory {
  recipe: ReliefRecipe;
  arrays: BlobArrays;
  file: RecipeFile | null;
  dirty: boolean;
  layer: number;
  shape: number;
}

const memory = new WeakMap<TerrainBehaviour, RecipeMemory>();

/**
 * The relief recipe open in the terrain inspector: the layers, the selected
 * layer and shape, the file it came from, and applying it to the terrain.
 */
@Injectable()
export class ReliefRecipeState {
  private readonly state = inject(TerrainInspectorStateService);
  private readonly editorState = inject(EditorStateService);
  private readonly files = inject(ReliefRecipeFilesService);

  recipe: ReliefRecipe = RecipeEditor.empty();
  arrays: BlobArrays = {};
  file: RecipeFile | null = null;
  dirty = false;
  /** Selected layer and shape (−1: none). */
  layer = -1;
  shape = -1;
  /** A line under the section: what just happened or went wrong. */
  message: { text: string; error: boolean } | null = null;
  /** Recipe files of the project, for the Open menu (null until listed). */
  available: RecipeFile[] | null = null;
  busyIo = false;

  /** The recipe or the selection changed (preview and gizmos follow). */
  readonly changed$ = new Subject<void>();

  /**
   * Takes the remembered recipe of the inspected terrain and any recipe asked
   * to open from the explorer.
   */
  attach(): void {
    const m = memory.get(this.state.terrain);
    if (m)
      Object.assign(this, {
        recipe: m.recipe,
        arrays: m.arrays,
        file: m.file,
        dirty: m.dirty,
        layer: m.layer,
        shape: m.shape,
      });
    this.state.shapeTool = this.shapeTool;
    void this.openRequested();
  }

  /** Remembers the recipe for the next time the terrain is inspected, and puts the shape gizmo away. */
  detach(): void {
    memory.set(this.state.terrain, {
      recipe: this.recipe,
      arrays: this.arrays,
      file: this.file,
      dirty: this.dirty,
      layer: this.layer,
      shape: this.shape,
    });
    this.state.shapeTool = NO_SHAPE_TOOL;
    if (this.state.tool === "shape") this.state.setTool(null);
  }

  /** The selected shape in the viewport. */
  readonly shapeTool: ShapeToolState = {
    shape: () => this.selectedShape,
    map: () => {
      const s = this.selectedShape;
      return s?.kind === "painted" ? (this.arrays[s.blob] ?? null) : null;
    },
    update: (change) => this.updateShape(change),
    paint: (u, v, dt, erase) => this.paintSelected(u, v, dt, erase),
    brush: () => this.state.maskBrush,
    done: () => this.changed$.next(),
  };

  /** Paints the selected painted shape's map under the mask brush. */
  private paintSelected(
    u: number,
    v: number,
    dt: number,
    erase: boolean,
  ): void {
    const s = this.selectedShape;
    if (s?.kind !== "painted") return;
    let map = this.arrays[s.blob];
    if (!(map instanceof Uint8Array) || map.length !== s.size * s.size) {
      map = new Uint8Array(s.size * s.size);
      this.arrays = { ...this.arrays, [s.blob]: map };
    }
    const area = Heightmaps.areaOf(this.state.terrain.grid);
    const b = this.state.maskBrush;
    const changed = PaintedMap.paint(map, s.size, {
      u,
      v,
      ru: b.radius / Math.max(area.x1 - area.x0, 1e-6),
      rv: b.radius / Math.max(area.z1 - area.z0, 1e-6),
      hardness: b.hardness,
      rate: Math.min(b.strength * dt * 8, 1),
      erase,
    });
    if (changed && !this.dirty) {
      this.dirty = true;
      this.state.notifyChanged();
    }
  }

  /** Puts the shape gizmo away when no shape is selected any more. */
  private syncTool(): void {
    if (!this.selectedShape && this.state.tool === "shape")
      this.state.tool = null;
  }

  /** Opens the recipe the explorer asked for, if any. */
  async openRequested(): Promise<void> {
    const req = this.editorState.requestedRelief();
    if (!req) return;
    this.editorState.requestedRelief.set(null);
    this.state.tab = "sculpt";
    this.state.setFolded("recipe", false);
    await this.open({ id: req.id, path: req.path });
  }

  get selectedLayer(): ReliefLayer | null {
    return this.recipe.layers[this.layer] ?? null;
  }

  get selectedShape(): LayerShape | null {
    return this.selectedLayer?.shapes[this.shape] ?? null;
  }

  /** The file's name without folder and extension, or null for an unsaved recipe. */
  get fileName(): string | null {
    return this.file
      ? this.file.path
          .split("/")
          .pop()!
          .replace(/\.relief$/i, "")
      : null;
  }

  // ---- Edits ----

  private edit(next: ReliefRecipe, keepSelection = true): void {
    if (next === this.recipe) return;
    this.recipe = next;
    this.dirty = true;
    if (!keepSelection || this.layer >= next.layers.length)
      this.layer = next.layers.length
        ? Math.min(Math.max(this.layer, 0), next.layers.length - 1)
        : -1;
    const shapes = this.selectedLayer?.shapes.length ?? 0;
    if (this.shape >= shapes) this.shape = shapes - 1;
    this.emit();
  }

  private emit(): void {
    this.syncTool();
    this.changed$.next();
    this.state.publish();
    this.state.notifyChanged();
  }

  /** Starts a new recipe with one layer over the whole terrain. */
  newRecipe(): void {
    this.recipe = RecipeEditor.addLayer(
      RecipeEditor.empty(),
      RecipeEditor.newLayer(tr("recipe.layer_ground"), true),
    );
    this.arrays = {};
    this.file = null;
    this.dirty = true;
    this.select(0, 0);
  }

  /** Starts from the river valley example. */
  useValley(): void {
    this.recipe = ValleyRecipe.create((part) => tr(`recipe.valley_${part}`));
    this.arrays = {};
    this.file = null;
    this.dirty = true;
    this.select(1, 0);
  }

  /**
   * Selects a layer and one of its shapes, and shows that shape's gizmo in the viewport.
   * @param layer The layer.
   * @param shape The shape.
   */
  select(layer: number, shape = 0): void {
    this.layer = layer;
    this.shape = this.recipe.layers[layer]?.shapes.length
      ? Math.min(shape, this.recipe.layers[layer].shapes.length - 1)
      : -1;
    if (this.selectedShape) this.state.tool = "shape";
    this.emit();
  }

  addLayer(): void {
    const first = this.recipe.layers.length === 0;
    this.edit(
      RecipeEditor.addLayer(
        this.recipe,
        RecipeEditor.newLayer(
          tr("recipe.layer_n", { n: this.recipe.layers.length + 1 }),
          first,
        ),
      ),
    );
    this.select(this.recipe.layers.length - 1, 0);
  }

  removeLayer(index: number): void {
    this.edit(RecipeEditor.removeLayer(this.recipe, index), false);
  }

  moveLayer(index: number, by: number): void {
    const next = RecipeEditor.moveLayer(this.recipe, index, by);
    if (next === this.recipe) return;
    this.edit(next);
    if (this.layer === index) this.select(index + by, this.shape);
  }

  duplicateLayer(index: number): void {
    this.edit(RecipeEditor.duplicateLayer(this.recipe, index, tr("recipe.copy_suffix")));
    this.select(index + 1, 0);
  }

  updateLayer(change: Partial<ReliefLayer>, index = this.layer): void {
    this.edit(RecipeEditor.updateLayer(this.recipe, index, change));
  }

  addShape(kind: ShapeKind): void {
    if (this.layer < 0) return;
    this.edit(
      RecipeEditor.addShape(this.recipe, this.layer, kind, RecipeEditor.freePaintedName(this.recipe)),
    );
    this.select(this.layer, this.recipe.layers[this.layer].shapes.length - 1);
  }

  removeShape(index: number): void {
    this.edit(RecipeEditor.removeShape(this.recipe, this.layer, index));
  }

  updateShape(
    change: Partial<LayerShape>,
    shape = this.shape,
    layer = this.layer,
  ): void {
    this.edit(RecipeEditor.updateShape(this.recipe, layer, shape, change));
  }

  /**
   * Sets a painted map (from the gizmo's brush).
   * @param name The map's name.
   * @param map Its samples.
   */
  setPainted(name: string, map: Uint8Array): void {
    this.arrays = { ...this.arrays, [name]: map };
    this.dirty = true;
    this.emit();
  }

  // ---- Files ----

  private get projectId(): string | null {
    return this.editorState.activeProject()?.id ?? null;
  }

  /** Lists the project's recipes for the Open menu. */
  async listFiles(): Promise<void> {
    const id = this.projectId;
    if (!id) return;
    try {
      this.available = await this.files.list(id);
    } catch {
      this.available = [];
    }
    this.state.notifyChanged();
  }

  /**
   * Opens a recipe file (the open one is replaced, unsaved edits included).
   * @param file The file.
   */
  async open(file: RecipeFile): Promise<void> {
    const id = this.projectId;
    if (!id) return;
    this.busyIo = true;
    this.state.notifyChanged();
    try {
      const loaded = await this.files.load(id, file);
      this.recipe = loaded.recipe;
      this.arrays = loaded.arrays;
      this.file = loaded.file;
      this.dirty = false;
      this.message = null;
      this.select(this.recipe.layers.length ? 0 : -1, 0);
    } catch (e) {
      this.message = {
        text:
          e instanceof DocumentError && e.reason === "newer"
            ? tr("error.recipe_newer")
            : tr("error.recipe_open_failed"),
        error: true,
      };
    } finally {
      this.busyIo = false;
      this.state.notifyChanged();
    }
  }

  /**
   * Saves the recipe: to its file, or as a new one when it has none or a name is given.
   * @param asName A name for a new file.
   */
  async save(asName?: string): Promise<void> {
    const id = this.projectId;
    if (!id) return;
    this.busyIo = true;
    this.state.notifyChanged();
    try {
      this.file = await this.files.save(
        id,
        this.recipe,
        this.arrays,
        asName !== undefined || !this.file
          ? (asName ?? tr("recipe.default_name"))
          : this.file,
      );
      this.dirty = false;
      this.available = null;
      this.message = {
        text: tr("status.recipe_saved", { name: this.fileName ?? "" }),
        error: false,
      };
    } catch {
      this.message = { text: tr("error.recipe_save_failed"), error: true };
    } finally {
      this.busyIo = false;
      this.state.notifyChanged();
    }
  }

  // ---- Apply ----

  /** Builds the terrain from the recipe (one undo step; Cancel undoes it). */
  async apply(): Promise<void> {
    if (this.state.busy || !this.recipe.layers.length) return;
    const terrain = this.state.terrain;
    const recipe = structuredClone(this.recipe);
    const arrays = this.arrays;
    terrain.beginStroke("heights");
    for (const c of terrain.grid.all()) terrain.history.save(c);
    let ok = false;
    try {
      ok = await this.state.runJob(
        "layers",
        new LayersJob(terrain.grid, recipe, arrays).steps(),
      );
    } finally {
      if (ok) terrain.endStroke();
      else terrain.cancelStroke();
    }
    this.state.notifyHistoryChanged();
    this.state.notifySceneEdited();
  }
}
