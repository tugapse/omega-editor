import { ChangeDetectionStrategy, Component, computed, effect, inject, input, untracked } from '@angular/core';
import { Observable } from 'rxjs';
import { PictureCache } from '../../services/picture-cache.service';

/**
 * A picture from the API (thumbnails need the JWT), or what is inside the
 * element while there is none or it is still loading.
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
  readonly fetch = input.required<() => Observable<Blob>>();

  readonly url = computed(() => (this.version() ? this.cache.urls().get(this.key()) : undefined));

  constructor() {
    effect(() => {
      const key = this.key();
      const version = this.version();
      const fetch = this.fetch();
      if (version) untracked(() => this.cache.load(key, version, fetch));
    });
  }
}
