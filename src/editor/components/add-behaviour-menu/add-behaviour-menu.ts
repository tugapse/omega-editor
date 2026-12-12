import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';

import { ClassMetadata } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.add_behaviour_menu');
const MENU_WIDTH = 320;
const MENU_MAX_HEIGHT = 400;
const VIEWPORT_MARGIN = 8;

@Component({
  selector: 'editor-add-behaviour-menu',
  standalone: true,
  imports: [],
  templateUrl: './add-behaviour-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-behaviour-menu.scss'],
})
export class AddBehaviourMenuComponent implements OnDestroy {
  @Input() behaviours: ClassMetadata[] = [];
  @Input() isOpen = false;
  @Input() menuX = 0;
  @Input() menuY = 0;
  @Input() searchPlaceholder = tr('label.search_placeholder');
  @Input() emptyText = tr('label.empty_text');

  @Output() behaviourSelected = new EventEmitter<ClassMetadata>();
  @Output() closeMenu = new EventEmitter<void>();

  searchQuery = '';

  private menuEl: HTMLElement | null = null;
  private searchInputEl: HTMLInputElement | null = null;
  private focusFrame = 0;

  /**
   * Portals the popup to document.body while open so ancestor transforms (movable
   * floating windows) and overflow clipping never trap or cut off the fixed menu.
   */
  @ViewChild('menuContainer') set menuContainer(ref: ElementRef<HTMLElement> | undefined) {
    const el = ref?.nativeElement ?? null;
    if (this.menuEl && this.menuEl !== el) {
      this.detachMenuEl();
    }
    this.menuEl = el;
    if (el && el.parentElement !== document.body) {
      document.body.appendChild(el);
    }
  }

  @ViewChild('searchInput') set searchInput(ref: ElementRef<HTMLInputElement> | undefined) {
    this.searchInputEl = ref?.nativeElement ?? null;
    if (this.searchInputEl) {
      cancelAnimationFrame(this.focusFrame);
      this.focusFrame = requestAnimationFrame(() => this.searchInputEl?.focus());
    }
  }

  constructor(private elementRef: ElementRef) {}

  ngOnDestroy(): void {
    cancelAnimationFrame(this.focusFrame);
    this.detachMenuEl();
  }

  get clampedX(): number {
    const max = Math.max(VIEWPORT_MARGIN, window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN);
    return Math.max(VIEWPORT_MARGIN, Math.min(this.menuX, max));
  }

  get clampedY(): number {
    const max = Math.max(VIEWPORT_MARGIN, window.innerHeight - MENU_MAX_HEIGHT - VIEWPORT_MARGIN);
    return Math.max(VIEWPORT_MARGIN, Math.min(this.menuY, max));
  }

  get filteredBehaviours(): ClassMetadata[] {
    if (!this.searchQuery) return this.behaviours;
    const lowerQuery = this.searchQuery.toLowerCase();
    return this.behaviours.filter(
      (b) =>
        b.name.toLowerCase().includes(lowerQuery) ||
        (b.description! || '').toLowerCase().includes(lowerQuery) ||
        b.type.toLowerCase().includes(lowerQuery),
    );
  }

  onSearch(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen) return;

    const target = event.target as Node | null;
    const clickedInside =
      (!!this.menuEl && !!target && this.menuEl.contains(target)) ||
      (!!target && this.elementRef.nativeElement.contains(target));
    if (!clickedInside) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) {
      this.close();
    }
  }

  selectBehaviour(behaviour: ClassMetadata, event: MouseEvent): void {
    event.stopPropagation();
    this.behaviourSelected.emit(behaviour);
    this.close();
  }

  private close(): void {
    this.searchQuery = '';
    this.closeMenu.emit();
  }

  private detachMenuEl(): void {
    if (this.menuEl && this.menuEl.parentElement === document.body) {
      document.body.removeChild(this.menuEl);
    }
    this.menuEl = null;
  }
}
