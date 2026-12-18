import { NgComponentOutlet } from '@angular/common';
import { Component, ElementRef, HostListener, inject, Input, Type, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { MovableDirective } from '@editor/shared/directives/moveable.directive';
import { WindowService } from '@editor/shell/window/window.service';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.window');

/**
 * @description Represents a draggable and configurable window component within the editor interface.
 * This component manages the display and interaction of a specific window instance,
 * handling events like focus and closing via the WindowService.
 * @component
 */
@Component({
  selector: 'editor-window',
  imports: [MovableDirective, Icon, NgComponentOutlet],
  templateUrl: './window.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './window.scss',
})
export class AssetExplorerWindow {
  /** Translation object for window-related strings. */
  protected readonly tr = tr;

  /** Unique identifier for this window instance. */
  @Input() windowId!: string;
  /** The title displayed on the window bar. */
  @Input() windowtitle = '';
  /** The name of the icon to display on the window. */
  @Input() windowIconName = '';
  /** Content to be displayed in the window's footer area. */
  @Input() windowFooter = '';
  /** The Angular component type to render inside the window body. */
  @Input() childComponentType!: Type<any>;
  /** Input properties to pass down to the child component. */
  @Input() childInputs?: Record<string, unknown>;
  /** Determines if the window should be active/focused. */
  @Input() isActive = false;
  /** Determines if the window is in a maximized state. */
  @Input() isMaximized = false;
  /** In the dock: hidden, but what it shows stays alive. */
  @Input() isMinimized = false;
  /** Stacking order from WindowService; set on the positioned box so it takes effect. */
  @Input() zIndex?: number;

  /**
   * Creates an instance of AssetExplorerWindow.
   * @param windowService Service responsible for managing window state (focus, close).
   */
  constructor(private windowService: WindowService) {}

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  /** A click inside a frame never reaches this page: the page losing the focus to it is what tells. */
  @HostListener('window:blur')
  onPageBlur() {
    const active = document.activeElement;
    if (active instanceof HTMLIFrameElement && this.element.nativeElement.contains(active)) this.onWindowClick();
  }

  /**
   * Handles the mousedown event on the window element.
   * Calls the window service to bring this window into focus.
   * @event mousedown
   */
  @HostListener('mousedown')
  onWindowClick() {
    this.windowService.focus(this.windowId);
  }

  /** Sends the window to the dock. */
  minimizeWindow() {
    this.windowService.minimize(this.windowId);
  }

  @ViewChild(NgComponentOutlet) private outlet?: NgComponentOutlet;

  /** Closes the window, unless what it shows has a canClose() that says no (unsaved work). */
  closeWindow() {
    const child = this.outlet?.componentInstance as { canClose?: () => boolean } | null | undefined;
    if (child?.canClose && !child.canClose()) return;
    this.windowService.close(this.windowId);
  }
}