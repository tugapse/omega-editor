import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { EditorStateService } from '@editor/services/editor-state.service';
import { bakeGeometry, bakeStats, propBinInput } from '@editor/scene/props/bake/bake';
import { writePropBin } from '@editor/scene/props/format/prop-bin-writer';
import { generatorOf } from '@editor/scene/props/generators/registry';
import { GrassRecipe, PropDocument, RockRecipe } from '@editor/scene/props/prop-types';
import { decodeImage, encodePng, toImageData } from './png-codec';
import { ImageFile, PropFile, PropFilesService } from './prop-files.service';
import { tr } from './prop-creator.utils';

/** The recipe's colour fields, as a key: a change to one of them redraws the texture. */
function colourKey(recipe: object): string {
  const r = recipe as Record<string, unknown>;
  return ['color', 'darkColor', 'moss', 'mossColor', 'tipColor', 'tipShade', 'tipAmount'].map((k) => String(r[k] ?? '')).join(':');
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

  readonly file = signal<PropFile | null>(null);
  readonly doc = signal<PropDocument | null>(null);
  private readonly saved = signal('');
  readonly dirty = computed(() => !!this.doc() && JSON.stringify(this.doc()) !== this.saved());
  readonly busy = signal(false);
  readonly message = signal<{ text: string; error?: boolean } | null>(null);

  /** What the preview shows. */
  readonly variant = signal(0);
  readonly lod = signal(0);

  /** Every variant at every level, baked. */
  readonly geometry = computed(() => {
    const doc = this.doc();
    return doc ? bakeGeometry(doc) : null;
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
    return doc ? generatorOf(doc.generator).doubleSided : false;
  });

  /** The albedo the preview draws with. */
  readonly texture = signal<ImageData | ImageBitmap | null>(null);
  /** Images of the project, for a provided albedo. */
  readonly images = signal<ImageFile[]>([]);

  private textureTimer: ReturnType<typeof setTimeout> | null = null;
  private textureKey = '';
  private pngCache = new Map<string, { bytes: Uint8Array; image: ImageBitmap }>();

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
      this.file.set(file);
      this.saved.set(JSON.stringify(doc));
      this.variant.set(0);
      this.lod.set(0);
      this.doc.set(doc);
      this.refreshTexture(true);
      void this.files.images(projectId).then((list) => this.images.set(list)).catch(() => undefined);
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
      const albedo = await this.albedoFor(projectId, doc);
      const bytes = writePropBin(propBinInput(doc, geometry, albedo));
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
    const pixels = generatorOf(doc.generator).texture(doc.recipe as never, doc.seed);
    return { bytes: await encodePng(pixels), width: pixels.width, height: pixels.height };
  }

  private async png(projectId: string, ref: string): Promise<{ bytes: Uint8Array; image: ImageBitmap }> {
    let entry = this.pngCache.get(ref);
    if (!entry) {
      const bytes = await this.files.imageBytes(projectId, ref);
      entry = { bytes, image: await decodeImage(bytes) };
      this.pngCache.set(ref, entry);
    }
    return entry;
  }

  /** Keeps the shown variant and level inside the prop's. */
  private clampView(): void {
    const doc = this.doc();
    if (!doc) return;
    if (this.variant() >= doc.variants) this.variant.set(doc.variants - 1);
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
    // The generated texture depends on the seed and the colours only (not on the shape).
    const key = source.source === 'png' ? `png:${source.asset}` : `gen:${doc.generator}:${doc.seed}:${colourKey(doc.recipe)}`;
    if (key === this.textureKey) return;
    this.textureKey = key;
    if (this.textureTimer) clearTimeout(this.textureTimer);
    const run = async () => {
      const current = this.doc();
      const projectId = this.projectId;
      if (!current || !projectId) return;
      try {
        if (source.source === 'png') this.texture.set((await this.png(projectId, source.asset)).image);
        else this.texture.set(toImageData(generatorOf(current.generator).texture(current.recipe as never, current.seed)));
      } catch (err) {
        this.message.set({ text: tr('error.texture_failed', { reason: (err as Error).message }), error: true });
      }
    };
    if (now) void run();
    else this.textureTimer = setTimeout(() => void run(), TEXTURE_DELAY_MS);
  }
}
