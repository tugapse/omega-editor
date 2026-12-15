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

/**
 * @component
 * @description A menu component used to display and select available behaviours for an editor context.
 * It handles positioning, filtering via search, and closing the menu upon interaction outside of itself.
 */
@Component({
  selector: 'editor-add-behaviour-menu',
  standalone: true,
  imports: [],
  templateUrl: './add-behaviour-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-behaviour-menu.scss'],
})
export class AddBehaviourMenuComponent implements OnDestroy {
  /**
   * @input The list of available behaviours to display in the menu.
   * @type {ClassMetadata[]}
   */
  @Input() behaviours: ClassMetadata[] = [];
  /**
   * @input Controls the visibility state of the menu.
   * @type {boolean}
   */
  @Input() isOpen = false;
  /**
   * @input The desired X coordinate for the menu's position.
   * @type {number}
   */
  @Input() menuX = 0;
  /**
   * @input The desired Y coordinate for the menu's position.
   * @type {number}
   */
  @Input() menuY = 0;
  /**
   * @input The placeholder text for the search input field.
   * @type {string}
   */
  @Input() searchPlaceholder = tr('label.search_placeholder');
  /**
   * @input The text displayed when no behaviours match the search query.
   * @type {string}
   */
  @Input() emptyText = tr('label.empty_text');

  /**
   * @output Emitted when a behaviour is selected from the menu.
   * @event ClassMetadata
   */
  @Output() behaviourSelected = new EventEmitter<ClassMetadata>();
  /**
   * @output Emitted when the menu is closed.
   * @event void
   */
  @Output() closeMenu = new EventEmitter<void>();

  searchQuery = '';

  private menuEl: HTMLElement | null = null;
  private searchInputEl: HTMLInputElement | null = null;
  private focusFrame = 0;

  /**
   * Portals the popup to document.body while open so ancestor transforms (movable
   * floating windows) and overflow clipping never trap or cut off the fixed menu.
   * @viewChild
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

  /**
   * Focuses the search input element when the component initializes or becomes visible.
   * @viewChild
   */
  @ViewChild('searchInput') set searchInput(ref: ElementRef<HTMLInputElement> | undefined) {
    this.searchInputEl = ref?.nativeElement ?? null;
    if (this.searchInputEl) {
      cancelAnimationFrame(this.focusFrame);
      this.focusFrame = requestAnimationFrame(() => this.searchInputEl?.focus());
    }
  }

  /**
   * @constructor
   * @param {ElementRef} elementRef - Reference to the host element.
   */
  constructor(private elementRef: ElementRef) {}

  /**
   * @method ngOnDestroy
   * Cleans up any pending animation frames and detaches the menu element from the DOM.
   */
  ngOnDestroy(): void {
    cancelAnimationFrame(this.focusFrame);
    this.detachMenuEl();
  }

  /**
   * @getter clampedX
   * Calculates the X position, ensuring it stays within viewport bounds with margins.
   * @returns {number} The clamped X coordinate.
   */
  get clampedX(): number {
    const max = Math.max(VIEWPORT_MARGIN, window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN);
    return Math.max(VIEWPORT_MARGIN, Math.min(this.menuX, max));
  }

  /**
   * @getter clampedY
   * Calculates the Y position, ensuring it stays within viewport bounds with margins.
   * @returns {number} The clamped Y coordinate.
   */
  get clampedY(): number {
    const max = Math.max(VIEWPORT_MARGIN, window.innerHeight - MENU_MAX_HEIGHT - VIEWPORT_MARGIN);
    return Math.max(VIEWPORT_MARGIN, Math.min(this.menuY, max));
  }

  /**
   * @getter filteredBehaviours
   * Filters the list of behaviours based on the current search query.
   * @returns {ClassMetadata[]} The filtered array of behaviours.
   */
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

  /**
   * @method onSearch
   * Handles the input event from the search field, updating the internal search query.
   * @param {Event} event - The DOM event triggered by the input change.
   */
  onSearch(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  /**
   * @hostListener document:click
   * Closes the menu if a click event occurs outside of the menu element or the component's host element.
   * @param {MouseEvent} event - The mouse click event.
   */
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

  /**
   * @hostListener document:keydown.escape
   * Closes the menu when the Escape key is pressed.
   */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) {
      this.close();
    }
  }

  /**
   * @method selectBehaviour
   * Handles the selection of a behaviour, emits the selection event, and closes the menu.
   * @param {ClassMetadata} behaviour - The behaviour object selected by the user.
   * @param {MouseEvent} event - The mouse event that triggered the selection.
   */
  selectBehaviour(behaviour: ClassMetadata, event: MouseEvent): void {
    event.stopPropagation();
    this.behaviourSelected.emit(behaviour);
    this.close();
  }

  /**
   * @method close
   * Resets the search query and emits the close menu event.
   */
  private close(): void {
    this.searchQuery = '';
    this.closeMenu.emit();
  }

  /**
   * @method detachMenuEl
   * Removes the menu element from document.body if it was appended there.
   */
  private detachMenuEl(): void {
    if (this.menuEl && this.menuEl.parentElement === document.body) {
      document.body.removeChild(this.menuEl);
    }
    this.menuEl = null;
  }
}