import {
  Component,
  EventEmitter,
  Input,
  Output,
  HostListener,
  ElementRef,
  ChangeDetectionStrategy
} from '@angular/core';

import { ClassMetadata } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.add_behaviour_menu');

@Component({
  selector: 'editor-add-behaviour-menu',
  standalone: true,
  imports: [],
  templateUrl: './add-behaviour-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-behaviour-menu.scss'],
})
export class AddBehaviourMenuComponent {
  @Input() behaviours: ClassMetadata[] = [];
  @Input() isOpen = false;
  @Input() menuX = 0;
  @Input() menuY = 0;
  @Input() searchPlaceholder = tr('label.search_placeholder');
  @Input() emptyText = tr('label.empty_text');

  @Output() behaviourSelected = new EventEmitter<ClassMetadata>();
  @Output() closeMenu = new EventEmitter<void>();

  searchQuery = '';

  constructor(private elementRef: ElementRef) {}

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

    // Check if click was inside the component
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.closeMenu.emit();
    }
  }

  selectBehaviour(behaviour: ClassMetadata, event: MouseEvent): void {
    event.stopPropagation();
    this.behaviourSelected.emit(behaviour);
    this.closeMenu.emit();
    this.searchQuery = '';
  }
}
