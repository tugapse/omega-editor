import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { EditorStateService } from '@editor/services/editor-state.service';
import { bakeGeometry, bakeStats, propBinInput, variantCount } from '@editor/scene/props/bake/bake';
import { writePropBin } from '@editor/scene/props/format/prop-bin-writer';
import { generatorOf } from '@editor/scene/props/generators/registry';
import { ModelSource, ModelSources } from '@editor/scene/props/models/model-source';
import { GeneratorId, GrassRecipe, ModelRecipe, PropDocument, RockRecipe, TreeRecipe, defaultRecipe } from '@editor/scene/props/prop-types';
import { ModelLoaderService } from './model-loader.service';
import { decodeImage, encodePng, toImageData } from './png-codec';
import { ImageFile, PropFile, PropFilesService } from './prop-files.service';
import { tr } from './prop-creator.utils';

/** The recipe's colour fields, as a key: a change to one of them redraws the texture. */
function colourKey(recipe: object): string {
  const r = recipe as Record<string, unknown>;
  return ['color', 'darkColor', 'moss', 'mossColor', 'tipColor', 'tipShade', 'tipAmount', 'barkColor', 'barkDark', 'leafColor', 'leafColor2', 'leafShape'].map((k) => String(r[k] ?? '')).join(':');
}

/** How long the generated texture waits after the last change before it is redrawn. */
const TEXTURE_DELAY_MS = 180;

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

  readonly file = signal<PropFile | null>(null);
  readonly doc = signal<PropDocument | null>(null);
  private readonly saved = signal('');
  readonly dirty = computed(() => !!this.doc() && JSON.stringify(this.doc()) !== this.saved());
  readonly busy = signal(false);
  readonly message = signal<{ text: string; error?: boolean } | null>(null);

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
  readonly modelFiles = signal<ImageFile[]>([]);

  /** Every variant at every level, baked. */
  readonly geometry = computed(() => {
    const doc = this.doc();
    return doc ? bakeGeometry(doc, undefined, this.sources()) : null;
  });
  /** How many variants the prop bakes. */
  readonly variantCount = computed(() => {
    const doc = this.doc();
    return doc ? variantCount(doc) : 0;
  });
  readonly stats = computed(() => {
    const g = this.geometry();
    return g ? bakeStats(g) : null;
  });
  readonly mesh = computed(() => {
    const g = this.geometry();
    if (!g) return null;
    return (g.meshes.find((m) => m.variant === this.variant() && m.lod === this.lod()) ?? g.meshes[0])?.mesh ?? null;
  });

  /** Whether the prop's triangles are seen from both sides. */
  readonly doubleSided = computed(() => {
    const doc = this.doc();
    return doc ? generatorOf(doc.generator).doubleSided(doc.recipe as never) : false;
  });

  /** Alpha below which the albedo is cut out (leaf cards). */
  readonly alphaCutoff = computed(() => {
    const doc = this.doc();
    return doc ? (generatorOf(doc.generator).alphaCutoff?.(doc.recipe as never) ?? 0) : 0;
  });

  /** The albedo the preview draws with. */
  readonly texture = signal<ImageData | ImageBitmap | null>(null);
  /** Images of the project, for a provided albedo. */
  readonly images = signal<ImageFile[]>([]);

  private textureTimer: ReturnType<typeof setTimeout> | null = null;
  private textureKey = '';
  private pngCache = new Map<string, { bytes: Uint8Array; image: ImageBitmap }>();
  private modelLoads = new Map<string, Promise<ModelSource | null>>();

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
      this.saved.set(JSON.stringify(doc));
      this.variant.set(0);
      this.lod.set(0);
      this.doc.set(doc);
      this.refreshTexture(true);
      this.syncModels();
      void this.files.images(projectId).then((list) => this.images.set(list)).catch(() => undefined);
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
  }

  /**
   * Switches the prop to another generator, with that generator's defaults.
   * @param generator The generator.
   */
  setGenerator(generator: GeneratorId): void {
    const doc = this.doc();
    if (!doc || doc.generator === generator) return;
    this.update({ generator, recipe: defaultRecipe(generator, doc.category) });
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
    if (!projectId || !file || !doc || !geometry) return false;
    this.busy.set(true);
    try {
      if (doc.generator === 'model') {
        await this.modelsLoaded(doc.recipe as ModelRecipe);
        const missing = (doc.recipe as ModelRecipe).models.filter((m) => !this.sources().has(m));
        if (missing.length) throw new Error(tr('error.models_not_loaded', { count: missing.length }));
      }
      const albedo = await this.albedoFor(projectId, doc);
      // Read again: the models may have finished loading while this waited.
      const bytes = writePropBin(propBinInput(doc, this.geometry() ?? geometry, albedo));
      await this.files.save(projectId, file, doc, bytes);
      this.saved.set(JSON.stringify(doc));
      this.message.set({ text: tr('status.saved', { path: file.path, size: (bytes.length / 1024).toFixed(1) }) });
      return true;
    } catch (err) {
      this.message.set({ text: tr('error.save_failed', { reason: (err as Error).message }), error: true });
      return false;
    } finally {
      this.busy.set(false);
    }
  }

  /** Back to the scene. */
  close(): void {
    this.editorState.setCentralView('canvas');
  }

  ngOnDestroy(): void {
    if (this.textureTimer) clearTimeout(this.textureTimer);
    for (const { image } of this.pngCache.values()) image.close();
  }

  /** The albedo stored in the bake: the generated one encoded, or the provided PNG as is. */
  private async albedoFor(projectId: string, doc: PropDocument) {
    const source = doc.material.albedo;
    if (source.source === 'png') {
      const png = await this.png(projectId, source.asset);
      return { bytes: png.bytes, width: png.image.width, height: png.image.height };
    }
    const pixels = generatorOf(doc.generator).texture(doc.recipe as never, doc.seed, this.sources());
    return { bytes: await encodePng(pixels), width: pixels.width, height: pixels.height };
  }

  private async png(projectId: string, ref: string): Promise<{ bytes: Uint8Array; image: ImageBitmap }> {
    let entry = this.pngCache.get(ref);
    if (!entry) {
      const bytes = await this.files.assetBytes(projectId, ref);
      entry = { bytes, image: await decodeImage(bytes) };
      this.pngCache.set(ref, entry);
    }
    return entry;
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
    const variants = variantCount(doc);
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
    const source = doc.material.albedo;
    // The generated texture depends on the seed and the colours only (not on the shape),
    // a model's on which of its models are loaded.
    const key = source.source === 'png'
      ? `png:${source.asset}`
      : doc.generator === 'model'
        ? `model:${(doc.recipe as ModelRecipe).models.filter((m) => this.sources().has(m)).join(',')}`
        : `gen:${doc.generator}:${doc.seed}:${colourKey(doc.recipe)}`;
    if (key === this.textureKey) return;
    this.textureKey = key;
    if (this.textureTimer) clearTimeout(this.textureTimer);
    const run = async () => {
      const current = this.doc();
      const projectId = this.projectId;
      if (!current || !projectId) return;
      try {
        if (source.source === 'png') this.texture.set((await this.png(projectId, source.asset)).image);
        else this.texture.set(toImageData(generatorOf(current.generator).texture(current.recipe as never, current.seed, this.sources())));
      } catch (err) {
        this.message.set({ text: tr('error.texture_failed', { reason: (err as Error).message }), error: true });
      }
    };
    if (now) void run();
    else this.textureTimer = setTimeout(() => void run(), TEXTURE_DELAY_MS);
  }
}
