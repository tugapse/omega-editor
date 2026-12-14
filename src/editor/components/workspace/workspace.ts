import { Component, Input, HostListener, ChangeDetectionStrategy } from '@angular/core';

import { EditorService } from '@editor/services/editor.service';

/**
 * @description Component responsible for managing the layout and resizing behavior of the editor workspace.
 * It controls the dimensions of the left panel, right panel, and footer area, allowing users to drag
 * boundaries to resize these sections dynamically.
 */
@Component({
  selector: 'workspace',
  standalone: true,
  imports: [],
  templateUrl: './workspace.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./workspace.scss'],
})
export class WorkspaceComponent {
  /**
   * @description Controls the visibility of the left panel.
   * @type {boolean}
   */
  @Input() showLeft = true;
  /**
   * @description Controls the visibility of the right panel.
   * @type {boolean}
   */
  @Input() showRight = true;
  /**
   * @description Controls the visibility of the footer area.
   * @type {boolean}
   */
  @Input() showFooter = true;

  leftWidth = 250;
  rightWidth = 340;
  footerHeight = 240;

  private resizing: 'left' | 'right' | 'footer' | null = null;

  // Track starting mouse coordinates and initial sizes
  private startX = 0;
  private startY = 0;
  private startLeftWidth = 0;
  private startRightWidth = 0;
  private startFooterHeight = 0;

  /**
   * @description Constructs the WorkspaceComponent, injecting the EditorService for canvas resizing requests.
   * @param {EditorService} editorService - Service responsible for editor operations.
   */
  constructor(private editorService: EditorService) {}

  /**
   * @description Initiates the resizing process when a resize handle is clicked.
   * Captures the initial mouse position and current dimensions to calculate subsequent changes.
   * @param {('left' | 'right' | 'footer')} panel - The panel boundary being resized.
   * @param {MouseEvent} event - The mouse event object from the click.
   */
  startResize(panel: 'left' | 'right' | 'footer', event: MouseEvent) {
    event.preventDefault();
    this.resizing = panel;

    // Capture starting state
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startLeftWidth = this.leftWidth;
    this.startRightWidth = this.rightWidth;
    this.startFooterHeight = this.footerHeight;

    document.body.style.cursor = panel === 'footer' ? 'ns-resize' : 'ew-resize';
  }

  /**
   * @description Handles mouse movement across the document while resizing is active.
   * Updates the component's width/height properties based on mouse delta.
   * @param {MouseEvent} event - The current mouse event object.
   */
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.resizing) return;

    // Calculate how far the mouse has moved from the initial click point
    const deltaX = event.clientX - this.startX;
    const deltaY = event.clientY - this.startY;

    if (this.resizing === 'left') {
      // Moving right increases left width
      this.leftWidth = Math.max(50, this.startLeftWidth + deltaX);
    } else if (this.resizing === 'right') {
      // Moving left increases right width (hence subtracting deltaX)
      this.rightWidth = Math.max(50, this.startRightWidth - deltaX);
    } else if (this.resizing === 'footer') {
      // Moving up increases footer height (hence subtracting deltaY)
      this.footerHeight = Math.max(50, this.startFooterHeight - deltaY);
    }
  }

  /**
   * @description Finalizes the resizing operation when the mouse button is released.
   * Resets the resizing state and notifies the EditorService to adjust the canvas size.
   * @hostListener
   */
  @HostListener('document:mouseup')
  onMouseUp() {
    if (this.resizing) {
      this.resizing = null;
      document.body.style.cursor = 'default';
      this.editorService.requestCanvasResize();
    }
  }
}