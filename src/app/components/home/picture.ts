import { ChangeDetectionStrategy, Component, computed, effect, inject, input, untracked } from '@angular/core';
import { Observable } from 'rxjs';
import { PictureCache } from '../../services/picture-cache.service';

/**
 * A picture component responsible for displaying an image either from a provided URL
 * or rendering custom content if no URL is available or loading.
 * It manages fetching and caching of picture data based on a unique key and version.
 */
@Component({
  selector: 'app-picture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (url(); as src) {
      <img [src]="src" alt="" draggable="false" />
    } @else {
      <ng-content></ng-content>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      animation: picture-in 0.25s ease-out;
    }
    @keyframes picture-in {
      from {
        opacity: 0;
      }
    }
  `,
})
export class Picture {
  private cache = inject(PictureCache);
  /** Identifies the picture ("scene:<id>"). */
  readonly key = input.required<string>();
  /** When it was taken; null or empty: there is no picture. */
  readonly version = input<string | null | undefined>(null);
  /** Function that returns an Observable of the Blob data to be fetched. */
  readonly fetch = input.required<() => Observable<Blob>>();

  /**
   * Computed property that returns the cached URL for the picture if a version is provided.
   * @returns {string | undefined} The URL string or undefined.
   */
  readonly url = computed(() => (this.version() ? this.cache.urls().get(this.key()) : undefined));

  constructor() {
    /**
     * Effect that triggers the loading of the picture data into the cache
     * whenever the key, version, or fetch function inputs change, provided a version exists.
     */
    effect(() => {
      const key = this.key();
      const version = this.version();
      const fetch = this.fetch();
      if (version) untracked(() => this.cache.load(key, version, fetch));
    });
  }
}