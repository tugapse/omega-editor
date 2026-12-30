import { Injectable, OnDestroy, computed, effect, inject, signal, untracked } from '@angular/core';
import { EditorStateService } from '@editor/core/editor-state.service';
import { GrassKinds } from '@editor/props/generators/grass/grass-kinds';
import { RockKinds } from '@editor/props/generators/rock/rock-kinds';
import { TreeSpecies } from '@editor/props/generators/tree/tree-species';
import { TextureRequest } from '@editor/props/generators/generator';
import { PropGenerators } from '@editor/props/generators/prop-generators';
import { ModelSource, ModelSources } from '@editor/props/models/model-reader';
import { GeneratorId, GrassRecipe, ModelRecipe, PropDocument, RockRecipe, TreeRecipe } from '@editor/props/prop-types';
import { PropTextures, TEXTURE_MAX, TextureComposer } from '@editor/props/textures/texture-composer';
import { ImagePixels, TextureParts } from '@editor/props/textures/texture-parts';
import { TexturePixels } from '@editor/props/textures/texture-noise';
import { PropPrefab } from '@editor/props/prefab/prop-prefab';
import { PropPrefabService } from '@editor/props/prefab/prop-prefab.service';
import { ModelLoaderService } from './model-loader.service';
import { ModelFile, PropFile, PropFilesService } from './prop-files.service';
import { tr } from './prop-creator.utils';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropBake } from '@editor/props/bake/prop-bake';
import { PropBaker } from '@editor/props/bake/prop-baker';
import { ImageCodec } from './image-codec';
import { SaveProgress } from './saving-box/saving-box';

/** How long the generated texture waits after the last change before it is redrawn. */
const TEXTURE_DELAY_MS = 180;
/** Texels across the variant looked at, where the texture is drawn at the size asked for. */
const PREVIEW_SIZE = 512;
/** The box of a save is seen at least this long, however fast it is. */
const SAVING_MIN_MS = 500;
/** How long it then says that it is saved. */
const SAVED_MS = 1400;

/**
 * The prop being edited in the Prop Creator: its recipe, the bake the preview
 * shows (redone on every change, it is fast for the generators there are) and
 * saving both files. One per Prop Creator.
 */
@Injectable()
export class PropCreatorState implements OnDestroy {
  private readonly files = inject(PropFilesService);
  private readonly editorState = inject(EditorStateService);
  private readonly loader = inject(ModelLoaderService);
  private readonly prefabs = inject(PropPrefabService);

  readonly file = signal<PropFile | null>(null);
  readonly doc = signal<PropDocument | null>(null);
  private readonly saved = signal('');
  readonly dirty = computed(() => !!this.doc() && JSON.stringify(this.doc()) !== this.saved());
  readonly busy = signal(false);
  readonly message = signal<{ text: string; error?: boolean } | null>(null);

  /** The tree, grass or rock the last species or kind took the place of, when it had changes to lose. */
  readonly replaced = signal<Pick<PropDocument, 'recipe' | 'lod'> | null>(null);

  /** How the last save is going; null when there is nothing to tell. */
  readonly saving = signal<SaveProgress | null>(null);
  private savedTimer: ReturnType<typeof setTimeout> | null = null;

  /** What the preview shows. */
  readonly variant = signal(0);
  readonly lod = signal(0);

  /** Model files the recipe uses, as they finish loading. */
  readonly sources = signal<ModelSources>(new Map());
  /** Models that could not be read, by reference: the reason. */
  readonly modelErrors = signal<ReadonlyMap<string, string>>(new Map());
  /** Models still loading. */
  readonly loadingModels = signal<ReadonlySet<string>>(new Set());
  /** Model files of the project, for the model generator. */
  readonly modelFiles = signal<ModelFile[]>([]);

  /** Project images given to the prop's parts, decoded, as they finish loading. */
  private readonly images = signal<ImagePixels>(new Map());
  /** The models with the images given to their materials. */
  private readonly givenSources = computed<ModelSources>(() => {
    const doc = this.doc();
    return doc?.generator === 'model' ? TextureParts.withGivenImages(this.sources(), doc, this.images()) : this.sources();
  });
  /** The parts images can be given to. */
  readonly parts = computed(() => {
    const doc = this.doc();
    return doc ? PropGenerators.get(doc.generator).parts(doc.recipe as never, this.givenSources()) : [];
  });

  /** Every variant at every level, baked. */
  readonly geometry = computed(() => {
    const doc = this.doc();
    return doc ? PropBake.geometry(doc, undefined, this.givenSources()) : null;
  });
  /** How many variants the prop bakes. */
  readonly variantCount = computed(() => {
    const doc = this.doc();
    return doc ? PropBake.variantCount(doc) : 0;
  });
  readonly stats = computed(() => {
    const g = this.geometry();
    return g ? PropBake.stats(g) : null;
  });
  readonly mesh = computed(() => {
    const g = this.geometry();
    if (!g) return null;
    return (g.meshes.find((m) => m.variant === this.variant() && m.lod === this.lod()) ?? g.meshes[0])?.mesh ?? null;
  });

  /** Metres of one unit of the prop, as a terrain or a prefab shows it at size 1. */
  readonly metres = computed(() => {
    const doc = this.doc(), g = this.geometry();
    return doc && g ? PropPrefab.metres({ category: doc.category, footprint: g.footprint, metres: PropGenerators.get(doc.generator).metres?.(doc.recipe as never) }) : 1;
  });

  /** Whether the prop's triangles are seen from both sides. */
  readonly doubleSided = computed(() => {
    const doc = this.doc();
    return doc ? PropGenerators.get(doc.generator).doubleSided(doc.recipe as never) : false;
  });

  /** Alpha below which the albedo is cut out (leaf cards). */
  readonly alphaCutoff = computed(() => {
    const doc = this.doc();
    return doc ? PropBake.alphaCutoff(doc, this.cutout()) : 0;
  });

  /** Whether the textures repeat past their top and bottom. */
  readonly repeatsUp = computed(() => {
    const doc = this.doc();
    return doc ? !!PropGenerators.get(doc.generator).repeatsUp : false;
  });

  /** The albedo the preview draws with. */
  readonly texture = signal<ImageData | null>(null);
  /** The normal map the preview draws with, or null for none. */
  readonly normal = signal<ImageData | null>(null);
  private readonly cutout = signal(false);

  private textureTimer: ReturnType<typeof setTimeout> | null = null;
  private textureKey = '';
  /** The textures being drawn beside the page. */
  private drawing: Promise<void> | null = null;
  private imageLoads = new Map<string, Promise<TexturePixels | null>>();
  private modelLoads = new Map<string, Promise<ModelSource | null>>();

  constructor() {
    // Another variant is looked at: the preview has only the texture of the one shown.
    effect(() => {
      this.variant();
      untracked(() => this.refreshTexture(true));
    });
  }

  private get projectId(): string | null {
    return this.editorState.activeProject()?.id ?? null;
  }

  /**
   * Opens a prop file.
   * @param file The file.
   */
  async open(file: PropFile): Promise<void> {
    const projectId = this.projectId;
    if (!projectId) return;
    this.busy.set(true);
    this.message.set(null);
    try {
      const doc = await this.files.load(projectId, file);
      // Models that failed are tried again.
      for (const ref of this.modelErrors().keys()) this.modelLoads.delete(ref);
      this.modelErrors.set(new Map());
      this.file.set(file);
      this.replaced.set(null);
      this.saved.set(JSON.stringify(doc));
      this.variant.set(0);
      this.lod.set(0);
      this.doc.set(doc);
      // The images may have changed in the project since.
      this.imageLoads.clear();
      this.images.set(new Map());
      this.textureKey = '';
      this.refreshTexture(true);
      this.syncModels();
      this.syncImages();
      void this.files.models(projectId).then((list) => this.modelFiles.set(list)).catch(() => undefined);
    } catch (err) {
      this.doc.set(null);
      this.message.set({ text: tr('error.open_failed', { path: file.path, reason: (err as Error).message }), error: true });
    } finally {
      this.busy.set(false);
    }
  }

  /**
   * Changes fields of the prop.
   * @param patch The fields.
   */
  update(patch: Partial<PropDocument>): void {
    const doc = this.doc();
    if (!doc) return;
    this.doc.set({ ...doc, ...patch } as PropDocument);
    this.clampView();
    this.refreshTexture();
    this.syncModels();
    this.syncImages();
  }

  /**
   * Switches the prop to another generator, with that generator's defaults.
   * @param generator The generator.
   */
  setGenerator(generator: GeneratorId): void {
    const doc = this.doc();
    if (!doc || doc.generator === generator) return;
    this.replaced.set(null);
    // Its parts are others: the images go too.
    this.update({ generator, recipe: PropDefaults.recipe(generator, doc.category), material: { ...doc.material, parts: {} } });
  }

  /**
   * Changes fields of the tree recipe.
   * @param patch The fields.
   */
  updateTree(patch: Partial<TreeRecipe>): void {
    const doc = this.doc();
    if (!doc) return;
    this.update({ recipe: { ...(doc.recipe as TreeRecipe), ...patch } });
  }

  /**
   * Starts from another tree, grass or rock, with the levels of detail of a new one.
   * @param recipe What to start from.
   */
  start(recipe: TreeRecipe | GrassRecipe | RockRecipe): void {
    const doc = this.doc();
    if (!doc) return;
    const isUntouched = doc.generator === 'tree' ? TreeSpecies.isUntouched(doc.recipe as TreeRecipe)
      : doc.generator === 'rock' ? RockKinds.isUntouched(doc.recipe as RockRecipe) : GrassKinds.isUntouched(doc.recipe as GrassRecipe);
    if (!isUntouched) this.replaced.set({ recipe: doc.recipe, lod: doc.lod });
    this.update({ recipe, lod: PropDefaults.create(doc.category).lod });
  }

  /** Goes back to the one that the last species or kind took the place of. */
  bringBack(): void {
    const before = this.replaced();
    if (!before) return;
    this.replaced.set(null);
    this.update(before);
  }

  /**
   * Changes fields of the model recipe.
   * @param patch The fields.
   */
  updateModel(patch: Partial<ModelRecipe>): void {
    const doc = this.doc();
    if (!doc) return;
    this.update({ recipe: { ...(doc.recipe as ModelRecipe), ...patch } });
  }

  /**
   * Changes fields of the rock recipe.
   * @param patch The fields.
   */
  updateRock(patch: Partial<RockRecipe>): void {
    const doc = this.doc();
    if (!doc) return;
    this.update({ recipe: { ...(doc.recipe as RockRecipe), ...patch } });
  }

  /**
   * Changes fields of the grass recipe.
   * @param patch The fields.
   */
  updateGrass(patch: Partial<GrassRecipe>): void {
    const doc = this.doc();
    if (!doc) return;
    this.update({ recipe: { ...(doc.recipe as GrassRecipe), ...patch } });
  }

  /** A new random seed. */
  randomize(): void {
    this.update({ seed: Math.floor(Math.random() * 100000) });
  }

  /**
   * Bakes and writes both files.
   * @returns Whether it was saved.
   */
  async save(): Promise<boolean> {
    const projectId = this.projectId;
    const file = this.file();
    const doc = this.doc();
    const geometry = this.geometry();
    if (this.busy() || !projectId || !file || !doc || !geometry) return false;
    this.busy.set(true);
    this.tellSave({ phase: 'saving', text: file.path });
    const seen = new Promise((done) => setTimeout(done, SAVING_MIN_MS));
    try {
      // The bake holds the page: the box has to be on screen before it.
      await PropCreatorState.painted();
      if (doc.generator === 'model') {
        await this.modelsLoaded(doc.recipe as ModelRecipe);
        const missing = (doc.recipe as ModelRecipe).models.filter((m) => !this.sources().has(m));
        if (missing.length) throw new Error(tr('error.models_not_loaded', { count: missing.length }));
      }
      const loaded = await Promise.all(TextureParts.images(doc).map((ref) => this.loadImage(ref)));
      const lost = loaded.filter((i) => !i).length;
      if (lost) throw new Error(tr('error.images_not_loaded', { count: lost }));
      await PropGenerators.get(doc.generator).prepare?.(doc.recipe as never, doc.seed, PropBake.textureRequest(doc));
      const made = this.compose(doc);
      // Read again: the models may have finished loading while this waited.
      const bytes = await PropBaker.write(doc, this.geometry() ?? geometry, made);
      await this.files.save(projectId, file, doc, bytes);
      this.saved.set(JSON.stringify(doc));
      await seen;
      this.tellSave({ phase: 'saved', text: tr('status.saved', { path: file.path, size: (bytes.length / 1024).toFixed(1) }) });
      return true;
    } catch (err) {
      this.tellSave({ phase: 'failed', text: (err as Error).message });
      return false;
    } finally {
      this.busy.set(false);
    }
  }

  /** Makes a prefab of the prop, saved first when it has changes. */
  async makePrefab(): Promise<void> {
    const projectId = this.projectId, file = this.file();
    if (this.busy() || !projectId || !file || (this.dirty() && !(await this.save()))) return;
    try {
      let made = await this.prefabs.create(projectId, file);
      // Never baked.
      if (!made && (await this.save())) made = await this.prefabs.create(projectId, file);
      if (made) this.tellSave({ phase: 'saved', text: tr('status.prefab_made', { path: made.path }) });
    } catch (err) {
      this.tellSave({ phase: 'failed', text: (err as Error).message });
    }
  }

  /** Shows how a save is going; once saved, it goes by itself. */
  tellSave(progress: SaveProgress | null): void {
    if (this.savedTimer) clearTimeout(this.savedTimer);
    this.savedTimer = progress?.phase === 'saved' ? setTimeout(() => this.saving.set(null), SAVED_MS) : null;
    this.saving.set(progress);
  }

  ngOnDestroy(): void {
    if (this.textureTimer) clearTimeout(this.textureTimer);
    if (this.savedTimer) clearTimeout(this.savedTimer);
  }

  /** The prop's textures from what is loaded. */
  private compose(doc: PropDocument, request = PropBake.textureRequest(doc)): PropTextures {
    const sources = this.givenSources();
    const generator = PropGenerators.get(doc.generator);
    return TextureComposer.compose(
      () => generator.texture(doc.recipe as never, doc.seed, sources, request), this.parts(), doc.material, this.images(),
      generator.relief && (() => generator.relief!(doc.recipe as never, doc.seed, request)),
    );
  }

  /** Starts loading the images given to the parts that are not loaded yet. */
  private syncImages(): void {
    const doc = this.doc();
    if (doc) for (const ref of TextureParts.images(doc)) void this.loadImage(ref);
  }

  /** Loads a project image once; a failure is told and kept until the prop is opened again. */
  private loadImage(ref: string): Promise<TexturePixels | null> {
    const projectId = this.projectId;
    let load = this.imageLoads.get(ref);
    if (load || !projectId) return load ?? Promise.resolve(null);
    const loads = this.imageLoads;
    load = this.files.assetBytes(projectId, ref)
      .then((bytes) => ImageCodec.decode(bytes))
      .then((image) => {
        const pixels = ImageCodec.pixels(image, TEXTURE_MAX);
        this.images.update((m) => new Map(m).set(ref, pixels));
        this.refreshTexture(true);
        return pixels;
      })
      .catch((err: Error) => {
        this.message.set({ text: tr('error.texture_failed', { reason: err?.message || String(err) }), error: true });
        return null;
      });
    loads.set(ref, load);
    return load;
  }

  /** Starts loading the recipe's models that are not loaded yet. */
  private syncModels(): void {
    const doc = this.doc();
    if (doc?.generator !== 'model') return;
    for (const ref of (doc.recipe as ModelRecipe).models) void this.loadModel(ref);
  }

  /** Waits for every model of a recipe (loaded or failed). */
  private async modelsLoaded(recipe: ModelRecipe): Promise<void> {
    await Promise.all(recipe.models.map((ref) => this.loadModel(ref)));
  }

  /** Loads a model once; a failure is kept (and shown) until the prop is opened again. */
  private loadModel(ref: string): Promise<ModelSource | null> {
    const projectId = this.projectId;
    let load = this.modelLoads.get(ref);
    if (load || !projectId) return load ?? Promise.resolve(null);
    this.loadingModels.update((s) => new Set(s).add(ref));
    load = this.loader.load(projectId, ref).then(
      (model) => {
        this.sources.update((m) => new Map(m).set(ref, model));
        return model;
      },
      (err: Error) => {
        this.modelErrors.update((m) => new Map(m).set(ref, err?.message || String(err)));
        return null;
      },
    ).finally(() => {
      this.loadingModels.update((s) => {
        const next = new Set(s);
        next.delete(ref);
        return next;
      });
      this.refreshTexture(true);
    });
    this.modelLoads.set(ref, load);
    return load;
  }

  /** Keeps the shown variant and level inside the prop's. */
  private clampView(): void {
    const doc = this.doc();
    if (!doc) return;
    const variants = PropBake.variantCount(doc);
    if (this.variant() >= variants) this.variant.set(variants - 1);
    if (this.lod() >= doc.lod.levels) this.lod.set(doc.lod.levels - 1);
  }

  /**
   * Redraws the albedo when what it depends on changed: at once, or after the
   * edits settle (sliders send many).
   */
  private refreshTexture(now = false): void {
    const doc = this.doc();
    if (!doc) return;
    // The generated texture depends on the seed and the colours only (not on the shape;
    // a rock's is worked out on it),
    // a model's on which of its models are loaded; then the images given to the parts.
    const base = doc.generator === 'model'
      ? `model:${(doc.recipe as ModelRecipe).models.filter((m) => this.sources().has(m)).join(',')}`
      : doc.generator === 'rock' ? `rock:${doc.seed}:${doc.variants}:${JSON.stringify([doc.recipe, this.previewRequest(doc).only])}`
      : `gen:${doc.generator}:${doc.seed}:${PropCreatorState.colourKey(doc.recipe)}`;
    const key = `${base}|${JSON.stringify(doc.material)}|${TextureParts.images(doc).filter((ref) => this.images().has(ref)).join(',')}`;
    if (key === this.textureKey) return;
    this.textureKey = key;
    if (this.textureTimer) clearTimeout(this.textureTimer);
    if (now) void this.drawTexture();
    else this.textureTimer = setTimeout(() => void this.drawTexture(), TEXTURE_DELAY_MS);
  }

  /** Draws what the preview shows; what changes meanwhile is drawn after it. */
  private async drawTexture(): Promise<void> {
    while (this.drawing) await this.drawing;
    const doc = this.doc();
    if (!doc) return;
    const request = this.previewRequest(doc), prepared = PropGenerators.get(doc.generator).prepare?.(doc.recipe as never, doc.seed, request);
    try {
      if (prepared) {
        this.drawing = prepared;
        try { await prepared; } finally { this.drawing = null; }
        // Changed since: another is on its way.
        if (this.doc()?.recipe !== doc.recipe || this.doc()?.seed !== doc.seed) return;
      }
      const made = this.compose(doc, request);
      this.texture.set(ImageCodec.toImageData(made.albedo));
      this.normal.set(made.normal ? ImageCodec.toImageData(made.normal) : null);
      this.cutout.set(made.cutout);
    } catch (err) {
      this.message.set({ text: tr('error.texture_failed', { reason: (err as Error).message }), error: true });
    }
  }

  /** Only the variant shown, not too large: it is drawn again at every change. */
  private previewRequest(doc: PropDocument): TextureRequest {
    const request = PropBake.textureRequest(doc);
    return { ...request, size: Math.min(request.size, PREVIEW_SIZE), only: this.variant() };
  }

  /** The recipe's colour fields, as a key: a change to one of them redraws the texture. */
  private static colourKey(recipe: object): string {
    const r = recipe as Record<string, unknown>;
    return ['color', 'darkColor', 'moss', 'mossColor', 'tipColor', 'tipShade', 'tipAmount', 'barkKind', 'barkColor', 'barkDark', 'leafColor', 'leafColor2', 'leafShape'].map((k) => String(r[k] ?? '')).join(':') + JSON.stringify([r['foliage'] ?? '', r['heads'] ?? '']);
  }

  /** After what changed is on screen; soon anyway when the page is not (no frames are drawn then). */
  private static painted(): Promise<void> {
    return new Promise((done) => {
      requestAnimationFrame(() => requestAnimationFrame(() => done()));
      setTimeout(done, 100);
    });
  }
}
