import { ChangeDetectionStrategy, Component, ElementRef, HostListener, input, output, signal } from '@angular/core';
import { Icon } from '../icon/icon';
import { DropdownItem } from '../dropdown/dropdown';

/** An icon button that opens a list to pick one item from (the picked one is checked). */
@Component({
  selector: 'app-icon-dropdown',
  imports: [Icon],
  templateUrl: './icon-dropdown.html',
  styleUrl: './icon-dropdown.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconDropdown {
  readonly iconName = input.required<string>();
  readonly label = input('');
  readonly items = input<DropdownItem[]>([]);
  readonly selectedItem = input<DropdownItem | null>(null);
  readonly itemSelected = output<DropdownItem>();

  protected readonly open = signal(false);
  /** Where the list goes: under the button, its right edge on the button's. */
  protected readonly position = signal({ top: 0, right: 0 });

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  protected toggle(): void {
    if (this.open()) {
      this.open.set(false);
      return;
    }
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.position.set({ top: rect.bottom + 2, right: Math.max(4, window.innerWidth - rect.right) });
    this.open.set(true);
  }

  protected pick(item: DropdownItem): void {
    this.open.set(false);
    this.itemSelected.emit(item);
  }

  @HostListener('document:mousedown', ['$event'])
  protected onOutside(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.open.set(false);
  }
}
