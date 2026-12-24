import { ChangeDetectionStrategy, Component, computed, ElementRef, HostListener, inject, input, signal, viewChild } from '@angular/core';
import { MovableDirective } from '@editor/shared/directives/moveable.directive';
import { dockMenu } from '@editor/shell/docking/dock-zone-labels';
import { DockDragService } from '@editor/shell/docking/dock-drag.service';
import { PopOutService } from '@editor/shell/pop-out/pop-out.service';
import { EditorGuide } from '@editor/help/editor-guide.service';
import { helpPageOf } from '@editor/help/help-topics';
import { PopupMenu } from '@editor/shell/popup-menu/popup-menu';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';
import { WindowContentDirective } from './window-content.directive';
import { WindowContents } from './window-contents.service';
import { WindowConfig } from './window.interface';
import { WindowService } from './window.service';

const tr = scoped('editor.window');

/**
 * A window floating over the editor: moved by its title bar, resized by its
 * corner, and docked in the workspace by dropping it on a guide or from its menu.
 */
@Component({
  selector: 'editor-window',
  imports: [MovableDirective, Icon, PopupMenu, WindowContentDirective],
  templateUrl: './window.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './window.scss',
})
export class AssetExplorerWindow {
  protected readonly tr = tr;

  readonly win = input.required<WindowConfig>();
  readonly isActive = input(false);

  private readonly windows = inject(WindowService);
  private readonly drag = inject(DockDragService);
  protected readonly contents = inject(WindowContents);
  protected readonly popOut = inject(PopOutService);
  protected readonly guide = inject(EditorGuide);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');

  protected readonly maximized = computed(() => !!this.win().isMaximized);
  /** The guide's page about what it shows. */
  protected readonly helpPage = computed(() => helpPageOf(this.win().component));
  /** Where the menu with the places to dock in is open. */
  protected readonly dockMenuAt = signal<{ x: number; y: number } | null>(null);
  protected readonly dockItems = computed(() => dockMenu((zone) => {
    this.keepBounds();
    this.windows.dock(this.win().id, zone);
  }));

  /** An iframe keeps its own events: the page losing the focus to one inside this window is a click on it. */
  @HostListener('window:blur')
  onPageBlur(): void {
    const active = document.activeElement;
    if (active instanceof HTMLIFrameElement && this.element.nativeElement.contains(active)) this.onWindowClick();
  }

  @HostListener('mousedown')
  onWindowClick(): void {
    this.windows.focus(this.win().id);
  }

  protected minimize(): void {
    this.windows.minimize(this.win().id);
  }

  protected toggleMaximized(): void {
    this.windows.maximize(this.win().id, !this.maximized());
  }

  protected openDockMenu(event: MouseEvent): void {
    const { left, bottom } = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.dockMenuAt.set({ x: left, y: bottom });
  }

  protected openOutside(): void {
    this.keepBounds();
    void this.popOut.open(this.win().id);
  }

  protected dragged({ x, y }: { x: number; y: number }): void {
    if (!this.maximized()) this.drag.move(x, y);
  }

  protected dropped({ x, y }: { x: number; y: number }): void {
    if (this.maximized()) return;
    this.keepBounds();
    this.drag.drop(this.win().id, x, y);
  }

  /** Notes its position and size, to float there again. */
  private keepBounds(): void {
    if (this.maximized()) return;
    const { x, y, width, height } = this.frame().nativeElement.getBoundingClientRect();
    this.windows.setBounds(this.win().id, { x, y, width, height });
  }
}
