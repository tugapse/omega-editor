import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { GraphMaterial, GraphProperty, GraphPropertyControl, ResourceHandle, Resources, Texture } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { WindowService } from '@editor/shell/window/window.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { MISSING_TEXTURE_URI, TextureChoice } from '@editor/assets/texture-refs';
import { AssetSlot } from '@editor/inspectors/asset-slot/asset-slot';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { ShaderGraphWindow } from '../window/shader-graph-window';
import { ShaderGraphDocumentFile } from '../document/shader-graph-document-file';
import { colorToHex, hexToColor } from '@editor/shared/color-hex';
import { HdrColorEdits } from '@editor/shared/hdr-color';
import { shaderGraphsRefreshed } from '../scene/shader-graph-scene';
import { tr } from '../shader-graph.i18n';

/**
 * A graph material in the inspector: its graph (with a button to edit it)
 * and its values for the graph's properties.
 */
@Component({
  selector: 'editor-graph-material-fields',
  imports: [TextureSlot, AssetSlot],
  templateUrl: './graph-material-fields.html',
  styleUrl: './graph-material-fields.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphMaterialFields {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  private readonly windows = inject(WindowService);
  private readonly explorer = inject(AssetsExplorerService);

  readonly material = input.required<GraphMaterial>();

  protected readonly properties = signal<GraphProperty[]>([]);
  protected readonly failed = signal(false);
  private readonly hdr = new HdrColorEdits();
  /** Bumped when a value changes, to read the material again. */
  protected readonly version = signal(0);

  /** The textures this inspector holds for each material slot, released when replaced. */
  private static held = new WeakMap<GraphMaterial, Map<string, ResourceHandle<Texture>>>();

  constructor() {
    // Again when the material changes, and when its graph is saved with other properties.
    effect(() => {
      const material = this.material();
      shaderGraphsRefreshed();
      this.failed.set(false);
      this.hdr.clear();
      material.loadGraph().then(
        (graph) => {
          if (material !== this.material()) return;
          this.properties.set(graph.properties);
          this.version.update((v) => v + 1);
        },
        () => this.failed.set(true),
      );
    });
  }

  /** The ends of a property shown as a slider. */
  protected sliderOf(p: GraphProperty): Extract<GraphPropertyControl, { kind: 'slider' }> | null {
    return p.control?.kind === 'slider' ? p.control : null;
  }

  /** The .shadergraph file beside the material's compiled graph, if the project has it. */
  protected graphFile(): { id: string; path: string } | null {
    const id = this.material().graphUri.replace(/^asset:\/\//, '');
    const compiled = id ? this.explorer.findFile(id) : undefined;
    if (!compiled) return null;
    const path = compiled.path.replace(/\.shader\.json$/i, '.shadergraph');
    const file = this.explorer.files().find((f) => f.path === path);
    return file ? { id: file.id, path: file.path } : null;
  }

  protected graphName(): string {
    return this.graphFile()?.path.split('/').pop() ?? tr('label.graph_in_material');
  }

  protected openGraph(): void {
    const file = this.graphFile(), project = this.explorer.projectId();
    if (file && project) ShaderGraphWindow.open(this.windows, project, file);
  }

  protected numbers(p: GraphProperty): number[] {
    this.version();
    return this.material().numbersOf(p);
  }

  protected isHdr(p: GraphProperty): boolean {
    return p.control?.kind === 'hdr';
  }

  protected hex(p: GraphProperty): string {
    const n = this.numbers(p);
    return this.isHdr(p) ? this.hdr.hex(p.name, n) : colorToHex(n);
  }

  protected intensity(p: GraphProperty): number {
    return this.hdr.intensity(p.name, this.numbers(p));
  }

  protected setNumber(p: GraphProperty, index: number, raw: string): void {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    const next = [...this.numbers(p)];
    next[index] = n;
    this.set(p, next);
  }

  protected setHex(p: GraphProperty, hex: string): void {
    const n = this.numbers(p);
    this.set(p, this.isHdr(p) ? this.hdr.withHex(p.name, n, hex) : hexToColor(hex, n[3] ?? 1));
  }

  protected setIntensity(p: GraphProperty, raw: string): void {
    const next = this.hdr.withIntensity(p.name, this.numbers(p), raw);
    if (next) this.set(p, next);
  }

  protected reset(p: GraphProperty): void {
    delete this.material().values[p.name];
    this.changed();
  }

  protected hasOwn(p: GraphProperty): boolean {
    this.version();
    if (p.type === 'cubemap') return !!this.material().cubemaps[p.name];
    return p.type === 'texture' ? !!this.material().textures[p.name] : !!this.material().values[p.name];
  }

  protected textureOf(p: GraphProperty): Texture | null {
    this.version();
    return this.material().textures[p.name] ?? null;
  }

  protected cubemapOf(p: GraphProperty): string {
    this.version();
    return this.material().cubemaps[p.name] ?? '';
  }

  protected setCubemap(p: GraphProperty, uri: string): void {
    const { cubemaps } = this.material();
    if (uri) cubemaps[p.name] = uri;
    else delete cubemaps[p.name];
    this.changed();
  }

  protected async setTexture(p: GraphProperty, choice: TextureChoice | null): Promise<void> {
    const material = this.material();
    let slots = GraphMaterialFields.held.get(material);
    if (!slots) GraphMaterialFields.held.set(material, (slots = new Map()));
    slots.get(p.name)?.release();
    slots.delete(p.name);
    if (!choice) {
      delete material.textures[p.name];
      this.changed();
      return;
    }
    try {
      const handle = await Resources.for(this.editor.gl).textures.acquire(choice.uri ?? MISSING_TEXTURE_URI);
      slots.set(p.name, handle);
      material.textures[p.name] = handle.value;
      this.changed();
    } catch (error) {
      console.error(`[GraphMaterialFields] Could not load texture ${choice.uri}`, error);
    }
  }

  private set(p: GraphProperty, numbers: number[]): void {
    this.material().values[p.name] = numbers;
    this.changed();
  }

  private changed(): void {
    this.version.update((v) => v + 1);
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }
}
