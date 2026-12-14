import { Injectable, signal } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';

/**
 * Pictures that need the JWT (thumbnails from the API), kept as blob URLs.
 * Each key has a version (when the picture was taken): a newer version is
 * downloaded, and the old URL stays on screen until it arrives.
 * @injectable()
 * @providesIn('root')
 */
@Injectable({ providedIn: 'root' })
export class PictureCache {
  /** key → blob URL. */
  readonly urls = signal<ReadonlyMap<string, string>>(new Map());

  private versions = new Map<string, string>();
  private pending = new Set<string>();
  private failed = new Set<string>();

  /**
   * Downloads the picture unless this version is here, on its way, or failed before.
   * @param key The unique key for the picture.
   * @param version The version identifier for the picture.
   * @param fetch A function that returns an Observable of the Blob data to fetch.
   * @returns void
   */
  load(key: string, version: string, fetch: () => Observable<Blob>): void {
    const tag = `${key}@${version}`;
    if (this.versions.get(key) === version || this.pending.has(tag) || this.failed.has(tag)) return;
    this.pending.add(tag);
    firstValueFrom(fetch())
      .then((blob) => {
        const map = new Map(this.urls());
        const old = map.get(key);
        if (old) URL.revokeObjectURL(old);
        map.set(key, URL.createObjectURL(blob));
        this.versions.set(key, version);
        this.urls.set(map);
      })
      .catch(() => this.failed.add(tag))
      .finally(() => this.pending.delete(tag));
  }

  /**
   * Forgets a picture (its scene or project is gone).
   * @param key The unique key of the picture to forget.
   * @returns void
   */
  forget(key: string): void {
    const url = this.urls().get(key);
    if (!url) return;
    URL.revokeObjectURL(url);
    const map = new Map(this.urls());
    map.delete(key);
    this.versions.delete(key);
    this.urls.set(map);
  }
}