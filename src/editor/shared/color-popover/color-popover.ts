import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild, OnInit } from '@angular/core';
import { ColorPickerComponent } from 'src/app/components/color-picker/color-picker';
import { scoped } from '../../../i18n/i18n';
import { Anchor, PopoverPosition } from './popover-position';

/** Chrome's screen colour picker; not in every browser. */
type EyeDropperCtor = new () => { open(): Promise<{ sRGBHex: string }> };

const HEX = /^#?([0-9a-f]{6})$/i;

/**
 * The colour picker a colour field opens: the shared picker, the hex value and
 * a pick-from-screen button, placed inside the window next to the field.
 */
@Component({
  selector: 'editor-color-popover',
  imports: [ColorPickerComponent],
  templateUrl: './color-popover.html',
  styleUrl: './color-popover.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    popover: 'manual',
    role: 'dialog',
    '[attr.aria-label]': "tr('title.color')",
    '(document:mouseup)': 'release()',
  },
})
export class ColorPopover implements OnInit {
  protected readonly tr = scoped('editor.color_popover');
  /** The colour when it opens, "#rrggbb". */
  readonly value = input.required<string>();
  /** The field it belongs to, in the window. */
  readonly anchor = input.required<Anchor>();
  /** The colour while it changes. */
  readonly picked = output<string>();
  /** The colour was let go. */
  readonly settled = output<void>();

  protected readonly hex = signal('#000000');
  /** The colour given to the picker: only what does not come from the picker itself. */
  protected readonly shown = signal({ r: 0, g: 0, b: 0, a: 1 });
  protected readonly canPick = 'EyeDropper' in window;
  private readonly picker = viewChild.required(ColorPickerComponent);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private moved = false;

  ngOnInit(): void {
    this.show(this.value());
  }

  /** Shows it above everything, next to its field. */
  open(): void {
    this.host.showPopover();
    const { left, top } = PopoverPosition.beside(
      this.anchor(), this.host.getBoundingClientRect(), this.viewport(),
    );
    this.host.style.left = `${left}px`;
    this.host.style.top = `${top}px`;
  }

  /** The size of the browser window it is in. */
  private viewport(): { width: number; height: number } {
    const page = this.host.ownerDocument.defaultView ?? window;
    return { width: page.innerWidth, height: page.innerHeight };
  }

  /** The picker also tells its colour when it is given one: only a drag counts. */
  protected onPicker(hex: string): void {
    const picker = this.picker();
    if (!picker.isColorAreaDragging && !picker.isHueSliderDragging) return;
    this.hex.set(hex);
    this.moved = true;
    this.picked.emit(hex);
  }

  protected release(): void {
    if (!this.moved) return;
    this.moved = false;
    this.settled.emit();
  }

  protected setHex(e: Event): void {
    const field = e.target as HTMLInputElement;
    const match = HEX.exec(field.value.trim());
    if (match) this.choose(`#${match[1].toLowerCase()}`);
    else field.value = this.hex();
  }

  protected async pickFromScreen(): Promise<void> {
    const Dropper = (window as unknown as { EyeDropper: EyeDropperCtor }).EyeDropper;
    const picked = await new Dropper().open().catch(() => null);
    if (picked) this.choose(picked.sRGBHex.toLowerCase());
  }

  private choose(hex: string): void {
    this.show(hex);
    this.picked.emit(hex);
    this.settled.emit();
  }

  private show(hex: string): void {
    const n = parseInt(HEX.exec(hex)?.[1] ?? '000000', 16);
    this.hex.set(hex);
    this.shown.set({ r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 });
  }
}
