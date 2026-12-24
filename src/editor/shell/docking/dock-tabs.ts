import { ChangeDetectionStrategy, Component, inject, input, OnDestroy } from '@angular/core';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';
import { EditorGuide } from '@editor/help/editor-guide.service';
import { helpPageOf } from '@editor/help/help-topics';
import { PopOutService } from '../pop-out/pop-out.service';
import { WindowConfig } from '../window/window.interface';
import { WindowContents } from '../window/window-contents.service';
import { WindowService } from '../window/window.service';
import { DockDragService } from './dock-drag.service';
import { DockZone } from './dock-zones';
import { DockService } from './dock.service';

const tr = scoped('editor.docking');
/** How far a press moves before it is a drag (px). */
const DRAG_START = 6;

/** What a zone holds besides docked windows. */
export interface DockPanel {
  title: string;
  icon: string;
}

/** The tabs of a zone with docked windows. A tab dragged out floats, or docks where it is dropped. */
@Component({
  selector: 'editor-dock-tabs',
  imports: [Icon],
  templateUrl: './dock-tabs.html',
  styleUrl: './dock-tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DockTabs implements OnDestroy {
  readonly zone = input.required<DockZone>();
  readonly panel = input<DockPanel | null>(null);

  protected readonly tr = tr;
  protected readonly dock = inject(DockService);
  protected readonly windows = inject(WindowService);
  protected readonly contents = inject(WindowContents);
  protected readonly popOut = inject(PopOutService);
  protected readonly guide = inject(EditorGuide);
  private readonly drag = inject(DockDragService);
  private stopDrag: (() => void) | null = null;

  protected get shown(): string | null {
    return this.dock.shownIn(this.zone(), !!this.panel());
  }

  /** The guide's page about a docked window. */
  protected helpPage(id: string): string | undefined {
    const win = this.windows.find(id);
    return win && helpPageOf(win.component);
  }

  protected press(event: MouseEvent, win: WindowConfig): void {
    if (event.button !== 0) return;
    event.preventDefault();
    this.dock.select(this.zone(), win.id);
    this.followDrag(win.id, event.clientX, event.clientY);
  }

  /** The middle button closes, as in a browser. */
  protected auxClick(event: MouseEvent, win: WindowConfig): void {
    if (event.button === 1) this.contents.close(win.id);
  }

  private followDrag(id: string, startX: number, startY: number): void {
    let dragging = false;
    const move = (e: MouseEvent) => {
      dragging ||= Math.hypot(e.clientX - startX, e.clientY - startY) > DRAG_START;
      if (dragging) this.drag.move(e.clientX, e.clientY);
    };
    const up = (e: MouseEvent) => {
      this.stopDrag?.();
      if (!dragging || this.drag.drop(id, e.clientX, e.clientY)) return;
      // Let go on the tabs: a drag given up.
      const over = document.elementFromPoint(e.clientX, e.clientY);
      if (!over?.closest('editor-dock-tabs')) this.windows.float(id, { x: e.clientX - 60, y: e.clientY - 12 });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.stopDrag?.();
    };
    this.stopDrag = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      document.removeEventListener('keydown', key);
      this.stopDrag = null;
      // drop() still needs the guides: they go right after it.
      queueMicrotask(() => this.drag.cancel());
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    document.addEventListener('keydown', key);
  }

  ngOnDestroy(): void {
    this.stopDrag?.();
  }
}
