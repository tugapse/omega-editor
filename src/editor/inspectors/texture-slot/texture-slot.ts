import { Component, EventEmitter, HostListener, inject, Input, Output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Camera, renderTextureUri, Texture } from 'omega-game-engine';
import { EditorService } from '@editor/services/editor.service';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorStateService } from '@editor/services/editor-state.service';
import { EditorResourceLoader } from '@editor/services/editor-resource-loader.service';
import {
  BUILTIN_TEXTURES,
  DraggedAsset,
  isTextureAsset,
  MISSING_TEXTURE_URI,
  OMEGA_ASSET_DRAG_TYPE,
  TextureChoice,
  textureDisplayName,
  toAssetUri,
} from '@editor/scene/texture-refs';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.texture_slot');

/**
 * Unity-style texture field: thumbnail + name. Click to pick a project or
 * built-in texture, or drop a texture from the Asset Explorer.
 * Emits the chosen texture, or `null` for "None".
 */
@Component({
  selector: 'editor-texture-slot',
  templateUrl: './texture-slot.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './texture-slot.scss',
})
export class TextureSlot {
  protected readonly tr = tr;

  private assetService = inject(AssetService);
  private editorState = inject(EditorStateService);
  private resourceLoader = inject(EditorResourceLoader);
  private editorService = inject(EditorService);

  /**
   * @input label The display label for the texture slot.
   */
  @Input() label = tr('label.texture');
  /**
   * @input texture The currently selected Texture instance.
   */
  @Input() texture: Texture | null | undefined = null;
  /**
   * @input textureUri Optional direct URI (used when the target stores a URI string instead of a Texture instance).
   */
  @Input() textureUri: string | null | undefined = null;
  /**
   * @input showCameraTextures If true, includes textures rendered by scene cameras in the selection list.
   */
  @Input() showCameraTextures = true;
  /**
   * @input projectOnly If true, offers the project's images alone (no built-in textures), and an empty
   * slot is not drawn as a missing texture.
   */
  @Input() projectOnly = false;
  /**
   * @input noneLabel Optional custom label to display when no texture is selected.
   */
  @Input() noneLabel?: string;
  /**
   * @output textureSelected Emits the chosen TextureChoice or null if none is selected.
   */
  @Output() textureSelected = new EventEmitter<TextureChoice | null>();

  isOpen = signal(false);
  isDragOver = signal(false);
  isLoading = signal(false);
  search = signal('');
  projectTextures = signal<TextureChoice[]>([]);
  /** Textures the scene's cameras render into (`Camera.targetTexture`). */
  cameraTextures = signal<TextureChoice[]>([]);
  readonly builtinTextures = BUILTIN_TEXTURES;

  /** Asset names by id, to show "wall.png" instead of "asset://<uuid>". */
  private static assetNames = signal(new Map<string, string>());
  /** The project whose asset names are loaded (or loading). */
  private static namesProjectId: string | null = null;

  constructor() {
    this.loadAssetNames();
  }

  /**
   * @returns The active URI, prioritizing textureUri over texture?.textureUri.
   */
  private get activeUri(): string | null | undefined {
    return this.textureUri ?? this.texture?.textureUri;
  }

  /**
   * @returns True if no URI is active or if the active URI resolves to 'None'.
   */
  get isEmpty(): boolean {
    const uri = this.activeUri;
    return !uri || textureDisplayName(uri) === 'None';
  }

  /**
   * @returns The URL for the texture thumbnail preview. Uses MISSING_TEXTURE_URI if empty.
   */
  get previewUrl(): string | null {
    return this.resourceLoader.previewUrl(this.isEmpty ? MISSING_TEXTURE_URI : this.activeUri);
  }

  /**
   * @returns The preview URL for the missing texture placeholder.
   */
  readonly missingPreview = this.resourceLoader.previewUrl(MISSING_TEXTURE_URI);

  /**
   * @returns The display name of the texture, resolving asset IDs to filenames if possible.
   */
  get displayName(): string {
    const uri = this.activeUri;
    if (!uri) return this.noneLabel ?? textureDisplayName(uri);
    const id = uri.startsWith('asset://') ? uri.slice(8) : null;
    return (id && TextureSlot.assetNames().get(id)) || textureDisplayName(uri);
  }

  /**
   * Filters the provided list of textures based on the current search input.
   * @param list The array of TextureChoice objects to filter.
   * @returns A filtered array of TextureChoice objects.
   */
  filtered(list: TextureChoice[]): TextureChoice[] {
    const q = this.search().toLowerCase();
    return q ? list.filter((t) => t.name.toLowerCase().includes(q)) : list;
  }

  /**
   * Toggles the visibility of the texture selection dropdown.
   * If currently open, it closes it. If closed, it opens it and loads available textures.
   * @param event The mouse event triggering the toggle.
   */
  toggle(event: MouseEvent) {
    event.stopPropagation();
    if (this.isOpen()) {
      this.isOpen.set(false);
      return;
    }
    this.search.set('');
    this.isOpen.set(true);
    this.loadProjectTextures();
    if (this.showCameraTextures) this.loadCameraTextures();
    else this.cameraTextures.set([]);
  }

  /**
   * Handles the selection of a texture choice, closing the dropdown and emitting the result.
   * @param choice The selected TextureChoice, or null if the user selects "None".
   * @param event Optional mouse event.
   */
  choose(choice: TextureChoice | null, event?: MouseEvent) {
    event?.stopPropagation();
    this.isOpen.set(false);
    this.textureSelected.emit(choice);
  }

  /**
   * Closes the texture selection dropdown when the document is clicked outside the component.
   * @hostlistener document:click
   */
  @HostListener('document:click')
  close() {
    this.isOpen.set(false);
  }

  /**
   * Handles the drag-over event on the component area.
   * Prevents default behavior and sets the drag-over state if the data transfer contains an asset.
   * @param event The drag event.
   */
  onDragOver(event: DragEvent) {
    if (!event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    this.isDragOver.set(true);
  }

  /**
   * Handles the drag-leave event, resetting the drag-over state.
   */
  onDragLeave() {
    this.isDragOver.set(false);
  }

  /**
   * Handles the drop event. Parses the dropped asset, validates it as a texture,
   * updates asset name cache, and selects the texture.
   * @param event The drag event containing the dropped data.
   */
  onDrop(event: DragEvent) {
    this.isDragOver.set(false);
    const raw = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    if (!raw) return;
    event.preventDefault();
    const asset = JSON.parse(raw) as DraggedAsset;
    if (!isTextureAsset(asset)) {
      console.warn(`[TextureSlot] "${asset.name}" is not an image and cannot be used as a texture.`);
      return;
    }
    TextureSlot.rememberNames([[asset.id, asset.name]]);
    this.choose({ uri: toAssetUri(asset.id), name: asset.name });
  }

  /**
   * Loads all texture assets available in the currently active project.
   * Updates projectTextures signal upon completion.
   */
  private loadProjectTextures() {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId) return;
    this.isLoading.set(true);
    this.assetService.listAssets(projectId).subscribe({
      next: (index) => {
        const images = index.assets.filter((a) => isTextureAsset(a));
        TextureSlot.rememberNames(images.map((a) => [a.id, a.filename]));
        const textures = images.map((a) => ({ uri: toAssetUri(a.id), name: a.filename }));
        this.projectTextures.set(textures);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  /**
   * Loads textures generated by the scene's cameras (target textures).
   * Populates the cameraTextures signal.
   */
  private loadCameraTextures() {
    const objects = this.editorService.scene?.objects ?? [];
    const names = new Set(
      objects.filter((o): o is Camera => o instanceof Camera && !!o.targetTexture).map((c) => c.targetTexture),
    );
    this.cameraTextures.set([...names].sort().map((name) => ({ uri: renderTextureUri(name), name })));
  }

  /**
   * Loads the project's asset names once per project, ensuring asset IDs map to human-readable filenames for display.
   * Only runs if the active project has changed since the last load.
   */
  private loadAssetNames() {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId || TextureSlot.namesProjectId === projectId) return;
    TextureSlot.namesProjectId = projectId;
    TextureSlot.assetNames.set(new Map());
    this.assetService.listAssets(projectId).subscribe({
      next: (index) => TextureSlot.rememberNames(index.assets.map((a) => [a.id, a.filename])),
      error: () => (TextureSlot.namesProjectId = null),
    });
  }

  /**
   * Static helper to update the global cache of asset names.
   * @param entries An array of [assetId, assetName] tuples.
   */
  private static rememberNames(entries: [string, string][]) {
    const names = new Map(TextureSlot.assetNames());
    for (const [id, name] of entries) names.set(id, name);
    TextureSlot.assetNames.set(names);
  }
}