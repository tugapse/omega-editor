import { Directive, ElementRef, inject, input, OnChanges, OnDestroy } from '@angular/core';
import { WindowContents } from './window-contents.service';

/** The place on screen of a window's content (a floating window's body, a dock pane). */
@Directive({ selector: '[windowContent]' })
export class WindowContentDirective implements OnChanges, OnDestroy {
  /** The window's id. */
  readonly windowContent = input.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly contents = inject(WindowContents);

  // Not in an effect: the content has to be on the page when its own view starts, to read its theme and size.
  ngOnChanges(): void {
    this.contents.show(this.windowContent(), this.host);
  }

  ngOnDestroy(): void {
    this.contents.leave(this.host);
  }
}
