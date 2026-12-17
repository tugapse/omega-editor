import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LoadedImage, ResourceLoader, Resources, BuiltinTextureUrls, RenderTexture } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { scoped } from '../../i18n/i18n';
import { TextureRefs } from './texture-refs';

const tr = scoped('editor.services.editor_resource_loader');

/**
 * How the engine loads files inside the editor.
 *
 * Project files (`asset://<id>`) are behind the API's JWT, so they are
 * downloaded with the authenticated HttpClient: text as text, images as an
 * ImageBitmap for the GPU, models as bytes. Everything else uses the engine's default loader.
 * Scenes keep saving `asset://<id>`, never a URL or a token.
 */
@Injectable({ providedIn: 'root' })
export class EditorResourceLoader implements ResourceLoader {
  private assetService = inject(AssetService);
  private editorState = inject(EditorStateService);

  /** Object URLs of downloaded project images, for <img> previews in the UI. */
  private previews = new Map<string, string>();

  /** Makes the engine load through this loader. Safe to call more than once. */
  register(): void {
    Resources.setLoader(this);
  }

  /**
   * Loads text content from a URI, handling project assets via the AssetService.
   * @param uri The resource URI.
   * @returns A promise that resolves to the text content.
   */
  async loadText(uri: string): Promise<string> {
    const assetId = TextureRefs.assetId(uri);
    if (!assetId) return Resources.defaultLoader.loadText(uri);
    return (await this.download(assetId)).text();
  }

  /**
   * Loads binary data from a URI, handling project assets via the AssetService.
   * @param uri The resource URI.
   * @returns A promise that resolves to the ArrayBuffer containing the binary data.
   */
  async loadBinary(uri: string): Promise<ArrayBuffer> {
    const assetId = TextureRefs.assetId(uri);
    if (!assetId) return Resources.defaultLoader.loadBinary!(uri);
    return (await this.download(assetId)).arrayBuffer();
  }

  /**
   * Loads an image resource from a URI, handling project assets via the AssetService.
   * @param uri The resource URI.
   * @returns A promise that resolves to a LoadedImage object.
   */
  async loadImage(uri: string): Promise<LoadedImage> {
    const assetId = TextureRefs.assetId(uri);
    if (!assetId) return Resources.defaultLoader.loadImage(uri);
    const blob = await this.download(assetId);
    if (!this.previews.has(uri)) this.previews.set(uri, URL.createObjectURL(blob));
    return createImageBitmap(blob);
  }

  /**
   * A URL an <img> can show for a texture URI: the preview of a downloaded
   * project image, or a built-in texture's data URL.
   * @param uri The texture URI.
   * @returns The preview URL or null if none is available.
   */
  previewUrl(uri: string | null | undefined): string | null {
    if (!uri) return null;
    if (TextureRefs.assetId(uri)) return this.previews.get(uri) ?? null;
    // A camera's render texture has no image file to show.
    if (RenderTexture.isUri(uri)) return null;
    return BuiltinTextureUrls.of(uri) ?? uri;
  }

  /**
   * Releases the preview URLs (e.g. when leaving a project).
   */
  clearPreviews(): void {
    for (const url of this.previews.values()) URL.revokeObjectURL(url);
    this.previews.clear();
  }

  /**
   * Downloads the raw content of a project asset identified by its ID.
   * @param assetId The ID of the asset to download.
   * @returns A promise that resolves to a Blob containing the asset content.
   * @throws {Error} If no active project is found.
   */
  private async download(assetId: string): Promise<Blob> {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId) throw new Error(tr('error.no_active_project', { assetId: assetId }));
    return firstValueFrom(this.assetService.getRawAssetContent(projectId, assetId));
  }
}