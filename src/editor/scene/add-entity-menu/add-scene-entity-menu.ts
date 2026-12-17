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
import { SearchableMenuComponent } from '@editor/shell/searchable-menu/searchable-menu';

/**
 * @component
 * @description A menu component used to allow users to select a behaviour from a list of available behaviours.
 * It extends SearchableMenuComponent to provide search functionality over the list of behaviours.
 * @author AI Assistant
 */
@Component({
  selector: 'editor-add-behaviour-menu',
  standalone: true,
  imports: [],
  templateUrl: './add-scene-entity-menu.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-scene-entity-menu.scss'],
})
export class AddBehaviourMenuComponent extends SearchableMenuComponent {
  /**
   * @input The list of available behaviours to display in the menu.
   * @type {ClassMetadata[]}
   */
  @Input() behaviours: ClassMetadata[] = [];

  /**
   * @output Emitted when a behaviour is selected by the user.
   * @event behaviourSelected
   * @param {ClassMetadata} The selected behaviour metadata.
   */
  @Output() behaviourSelected = new EventEmitter<ClassMetadata>();

  /**
   * Gets a filtered list of behaviours based on the current search query.
   * Filters by name, description, or type, ignoring case.
   * @returns {ClassMetadata[]} The array of behaviours matching the search criteria.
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
}