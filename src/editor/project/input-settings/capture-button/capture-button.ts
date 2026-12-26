import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output, signal } from '@angular/core';
import { InputBinding } from 'src/runtime/input-settings';
import { scoped } from '../../../../i18n/i18n';
import { InputCapture } from '../input-capture';

const tr = scoped('editor.project.input_settings');

/** What the button waits for: a key, a controller's button, or any of them and the mouse's. */
export type CaptureOf = 'key' | 'controller' | 'any';

/** A button that waits for a press: of a key, of a controller or of the mouse on itself. */
@Component({
  selector: 'editor-input-capture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" class="action" [class.on]="waiting()" [class.key]="of() === 'key'" [title]="tr('title.capture_' + of())" (click)="toggle()">
    @if (waiting()) { {{ tr('status.press_' + of()) }} } @else { <ng-content /> }
  </button>`,
  styleUrls: ['../../../inspectors/settings/settings.scss', './capture-button.scss'],
})
export class CaptureButton {
  protected readonly tr = tr;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly of = input.required<CaptureOf>();
  readonly captured = output<InputBinding>();
  protected readonly waiting = signal(false);
  private capture: InputCapture | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.capture?.cancel());
  }

  protected toggle(): void {
    if (this.capture) return this.capture.cancel();
    const of = this.of(), any = of === 'any';
    this.waiting.set(true);
    this.capture = new InputCapture(
      this.element.ownerDocument.defaultView!,
      { keyboard: any || of === 'key', controller: any || of === 'controller', mouse: any ? this.element : undefined },
      (binding) => {
        this.capture = null;
        this.waiting.set(false);
        if (binding) this.captured.emit(binding);
      },
    );
  }
}
