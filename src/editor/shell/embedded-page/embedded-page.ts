import { ChangeDetectionStrategy, Component, DestroyRef, effect, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.embedded_page');

/** An address to show. Asking again for the same one, in a new object, goes back to it. */
export interface PageRequest {
  readonly url: string;
}

/** A page of its own (documentation, a viewer) inside a window of the editor. */
@Component({
  selector: 'editor-embedded-page',
  templateUrl: './embedded-page.html',
  styleUrl: './embedded-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmbeddedPage {
  readonly page = input.required<PageRequest>();
  readonly title = input.required<string>();

  protected readonly tr = tr;
  protected readonly loading = signal(true);
  /**
   * A press that started outside the frame (those inside never reach this page).
   * The frame lets the pointer through meanwhile, or it would swallow the moves
   * of a window being dragged or resized over it.
   */
  protected readonly dragging = signal(false);
  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');

  constructor() {
    effect(() => {
      this.frame().nativeElement.src = this.page().url;
    });
    // On capture: whatever is dragged may keep the event to itself.
    const listening = new AbortController();
    const options = { capture: true, signal: listening.signal };
    window.addEventListener('pointerdown', () => this.dragging.set(true), options);
    window.addEventListener('pointerup', () => this.dragging.set(false), options);
    window.addEventListener('pointercancel', () => this.dragging.set(false), options);
    inject(DestroyRef).onDestroy(() => listening.abort());
  }
}
