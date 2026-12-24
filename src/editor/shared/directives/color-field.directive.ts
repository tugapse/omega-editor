import { ApplicationRef, ComponentRef, createComponent, Directive, ElementRef, EnvironmentInjector, inject, OnDestroy } from '@angular/core';
import { ColorPopover } from '../color-popover/color-popover';

/**
 * Opens the editor's own colour picker on colour fields. The browser places
 * its own where it likes, and cuts it off at the window's edge. The field
 * still sends the native `input` (while picking) and `change` (when let go).
 */
@Directive({
  selector: 'input[type=color]',
  host: { '(click)': 'toggle($event)' },
})
export class ColorFieldDirective implements OnDestroy {
  private readonly input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly app = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private page: Document = document;
  private popover: ComponentRef<ColorPopover> | null = null;

  protected toggle(e: Event): void {
    e.preventDefault();
    if (this.popover) this.close();
    else this.open();
  }

  ngOnDestroy(): void {
    this.close();
  }

  private open(): void {
    // The field may be in a browser window of its own.
    this.page = this.input.ownerDocument;
    const popover = createComponent(ColorPopover, { environmentInjector: this.injector });
    this.popover = popover;
    popover.setInput('value', this.input.value);
    popover.setInput('anchor', this.input.getBoundingClientRect());
    popover.instance.picked.subscribe((hex) => {
      this.input.value = hex;
      this.send('input');
    });
    popover.instance.settled.subscribe(() => this.send('change'));
    this.page.body.append(popover.location.nativeElement);
    this.app.attachView(popover.hostView);
    popover.changeDetectorRef.detectChanges();
    popover.instance.open();
    this.page.addEventListener('pointerdown', this.onOutside, true);
    this.page.addEventListener('scroll', this.onOutside, true);
    this.page.addEventListener('keydown', this.onKey, true);
    window.addEventListener('resize', this.close);
  }

  private readonly close = (): void => {
    this.page.removeEventListener('pointerdown', this.onOutside, true);
    this.page.removeEventListener('scroll', this.onOutside, true);
    this.page.removeEventListener('keydown', this.onKey, true);
    window.removeEventListener('resize', this.close);
    const popover = this.popover;
    this.popover = null;
    popover?.destroy();
  };

  private readonly onOutside = (e: Event): void => {
    const at = e.target as Node;
    const popover = this.popover?.location.nativeElement as HTMLElement | undefined;
    // A press on the field itself is left to its click, which closes it.
    if (!popover?.contains(at) && !(e.type === 'pointerdown' && this.ownsPress(at))) this.close();
  };

  private ownsPress(at: Node): boolean {
    return at === this.input || !!this.input.closest('label')?.contains(at);
  }

  private readonly onKey = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    this.close();
    this.input.focus();
  };

  private send(type: 'input' | 'change'): void {
    this.input.dispatchEvent(new Event(type, { bubbles: true }));
  }
}
