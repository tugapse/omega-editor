import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { FontSample } from './font-sample';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.asset_thumbnail');

/** Largest side of a thumbnail, in pixels. */
const THUMB_SIZE = 160;
/** Downloads running at once (big textures should not block the rest of the editor). */
const CONCURRENCY = 3;
/** Images larger than this are not thumbnailed (the icon is shown instead). */
const MAX_BYTES = 40 * 1024 * 1024;

/**
 * @interface ThumbRequest
 * @description Defines the necessary parameters for requesting a thumbnail generation.
 */
interface ThumbRequest {
  /** The ID of the project containing the asset. */
  projectId: string;
  /** The unique ID of the asset. */
  id: string;
  /** The image's hash, or when a scene's picture was taken. */
  sha: string;
  /** A scene's or prefab's saved picture instead of the file itself. */
  picture: boolean;
  /** A font: its letters are drawn. */
  font?: boolean;
}

/**
 * Small previews of image assets for the Asset Explorer, made in the browser:
 * the file is downloaded (with the JWT), scaled down on a canvas and kept as
 * a blob URL. Keyed by asset id and content hash, so a replaced image gets a
 * new thumbnail. `thumbs` is a signal the grid reads; asking for a thumbnail
 * that is not ready yet queues it.
 * @class AssetThumbnailService
 * @description Manages the generation and caching of thumbnail previews for assets.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class AssetThumbnailService {
  private assets = inject(AssetService);

  /** asset id → blob URL of its thumbnail. */
  readonly thumbs = signal<ReadonlyMap<string, string>>(new Map());

  private known = new Map<string, string>(); // id → sha the thumbnail was made from
  private failed = new Set<string>(); // "id:sha"
  private queue: ThumbRequest[] = [];
  private running = 0;

  /**
   * Queues a thumbnail unless it is ready, queued or failed: of an image
   * asset (`sha` its hash), or with `picture` the saved picture of a scene or
   * prefab (`sha` when it was taken).
   * @param projectId The ID of the project.
   * @param id The ID of the asset.
   * @param sha The content hash or picture timestamp.
   * @param size The size parameter for scaling (though not explicitly used in scaling logic here, it's part of the signature).
   * @param picture If true, requests a saved picture instead of raw content.
   * @param font The file is a font.
   */
  request(projectId: string, id: string, sha: string, size: number, picture = false, font = false): void {
    const key = `${id}:${sha}`;
    if (this.known.get(id) === sha || this.failed.has(key) || size > MAX_BYTES) return;
    if (this.queue.some((r) => r.id === id && r.sha === sha)) return;
    this.queue.push({ projectId, id, sha, picture, font });
    this.pump();
  }

  /**
   * Full-size object URL of an image asset (for the preview); the caller revokes it.
   * @param projectId The ID of the project.
   * @param id The ID of the asset.
   * @returns A Promise resolving to the full image URL string.
   */
  async fullImageUrl(projectId: string, id: string): Promise<string> {
    const blob = await firstValueFrom(this.assets.getRawAssetContent(projectId, id));
    return URL.createObjectURL(blob);
  }

  /**
   * Forgets every thumbnail (another project opened).
   * Revokes all existing object URLs and clears the internal state.
   */
  clear(): void {
    this.thumbs().forEach((url) => URL.revokeObjectURL(url));
    this.thumbs.set(new Map());
    this.known.clear();
    this.failed.clear();
    this.queue = [];
  }

  /**
   * Processes the queue by starting new thumbnail generation tasks up to the concurrency limit.
   * This method recursively calls itself after each task completes to check for more work.
   */
  private pump(): void {
    while (this.running < CONCURRENCY && this.queue.length) {
      const next = this.queue.shift()!;
      this.running++;
      this.make(next).finally(() => {
        this.running--;
        this.pump();
      });
    }
  }

  /**
   * Executes the thumbnail generation process for a single request.
   * Fetches the asset content, scales it, and updates the internal thumbnail map upon success.
   * @param req The ThumbRequest object containing asset details.
   * @returns A Promise that resolves when the thumbnail operation is complete (success or failure).
   */
  private async make(req: ThumbRequest): Promise<void> {
    try {
      const blob = await firstValueFrom(
        req.picture ? this.assets.getThumbnail(req.projectId, req.id) : this.assets.getRawAssetContent(req.projectId, req.id),
      );
      const url = req.font ? await FontSample.draw(blob, THUMB_SIZE) : await this.scale(blob);
      const map = new Map(this.thumbs());
      const old = map.get(req.id);
      if (old) URL.revokeObjectURL(old);
      map.set(req.id, url);
      this.known.set(req.id, req.sha);
      this.thumbs.set(map);
    } catch {
      this.failed.add(`${req.id}:${req.sha}`);
    }
  }

  /**
   * Scales a raw Blob asset into a thumbnail image Blob, and returns a URL for it.
   * @param blob The raw image data as a Blob.
   * @returns A Promise resolving to the Blob URL string of the scaled thumbnail.
   * @throws Error if the canvas conversion fails.
   */
  private async scale(blob: Blob): Promise<string> {
    const bitmap = await createImageBitmap(blob);
    const ratio = Math.min(1, THUMB_SIZE / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * ratio));
    const h = Math.max(1, Math.round(bitmap.height * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!out) throw new Error(tr('error.thumbnail_failed'));
    return URL.createObjectURL(out);
  }
}