import { Component, ChangeDetectionStrategy, signal, HostListener, ElementRef, Output, EventEmitter, input, effect, model } from '@angular/core';

import { FileNode, ContextMenuAction } from '@editor/assets/file-explorer/file-explorer.model';

/**
 * @interface ContextMenuState
 * @description Defines the complete state required for the context menu component to operate.
 */
export interface ContextMenuState {
  /** Whether the context menu is currently visible. */
  isVisible: boolean;
  /** The X coordinate where the context menu should be displayed. */
  x: number;
  /** The Y coordinate where the context menu should be displayed. */
  y: number;
  /** The file node associated with the context menu, or null if none is selected. */
  node: FileNode | null;
  /** An array of available actions that can be performed via the context menu. */
  actions: ContextMenuAction[];
}

/**
 * @component ContextMenuComponent
 * @description A component responsible for displaying and handling interactions within a context menu.
 * It listens for clicks outside the menu to close it and emits events when an action is selected.
 * @property {ContextMenuState} state - The required state object controlling visibility and content.
 * @event actionExecuted - Emitted when a user clicks on a specific action within the menu.
 */
@Component({
  selector: 'app-context-menu',
  standalone: true,
  imports: [],
  templateUrl: './context-menu.component.html',
  styleUrl: './context-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContextMenuComponent {
  readonly state = model.required<ContextMenuState>();

  @Output() actionExecuted = new EventEmitter<{ action: ContextMenuAction; node: FileNode }>();

  /**
   * @constructor
   * @param {ElementRef} elementRef - A reference to the host element of this component.
   */
  constructor(private elementRef: ElementRef) {}

  /**
   * @hostListener document:click
   * @description Handles clicks anywhere on the document. If the menu is visible and the click
   * occurs outside the component's element, the menu is closed.
   * @param {MouseEvent} event - The mouse event object.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.state().isVisible) {
      return;
    }
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.close();
    }
  }

  /**
   * @description Handles the click event when a specific action item within the context menu is selected.
   * Emits the action and the associated node, then closes the menu.
   * @param {MouseEvent} event - The mouse event object.
   * @param {ContextMenuAction} action - The action object that was clicked.
   */
  onActionClick(event: MouseEvent, action: ContextMenuAction): void {
    event.stopPropagation();
    const currentState = this.state();
    if (currentState.node) {
      this.actionExecuted.emit({ action, node: currentState.node });
    }
    this.close();
  }

  /**
   * @description Updates the component state to set isVisible to false, effectively closing the context menu.
   */
  private close(): void {
    this.state.update(state => ({ ...state, isVisible: false }));
  }
}