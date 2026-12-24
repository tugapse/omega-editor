import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, input, OnDestroy, viewChild } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { DockDragService } from '../docking/dock-drag.service';
import { Box } from '../docking/dock-guides';
import { DockOverlay } from '../docking/dock-overlay';
import { DockPane } from '../docking/dock-pane';
import { DockPanel } from '../docking/dock-tabs';
import { DockZone } from '../docking/dock-zones';
import { DockService } from '../docking/dock.service';
import { WorkspaceLayoutService } from '../docking/workspace-layout.service';
import { PaneResizer } from './pane-resizer';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.docking');

/**
 * The editor's layout: the panels around the scene, the windows docked with
 * them, and the bars that size them. The sizes are remembered.
 */
@Component({
  selector: 'workspace',
  imports: [DockPane, DockOverlay, PaneResizer],
  templateUrl: './workspace.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./workspace.scss'],
})
export class WorkspaceComponent implements AfterViewInit, OnDestroy {
  readonly showLeft = input(true);
  readonly showRight = input(true);
  readonly showFooter = input(true);
  /** Only the scene, without panels or docked windows. */
  readonly sceneOnly = input(false);

  private readonly editor = inject(EditorService);
  private readonly dock = inject(DockService);
  private readonly drag = inject(DockDragService);
  protected readonly layout = inject(WorkspaceLayoutService);
  private readonly area = viewChild.required<ElementRef<HTMLElement>>('area');
  private readonly main = viewChild.required('main', { read: ElementRef });

  protected readonly panels: Record<Exclude<DockZone, 'split'>, DockPanel> = {
    left: { title: tr('label.scene_tree'), icon: 'fa-sitemap' },
    right: { title: tr('label.inspector'), icon: 'fa-sliders' },
    bottom: { title: tr('label.bottom_panel'), icon: 'fa-terminal' },
    center: { title: tr('label.scene'), icon: 'fa-cube' },
  };

  private resizing = false;
  private observer?: ResizeObserver;

  ngAfterViewInit(): void {
    this.drag.measure = () => ({
      workspace: WorkspaceComponent.boxOf(this.area()),
      main: WorkspaceComponent.boxOf(this.main()),
      sizes: this.layout.sizes(),
    });
    // The scene follows any change of its room, except on the way (it would flicker).
    this.observer = new ResizeObserver(() => {
      if (!this.resizing && this.main().nativeElement.clientWidth) this.editor.requestCanvasResize();
    });
    this.observer.observe(this.main().nativeElement);
  }

  ngOnDestroy(): void {
    this.drag.measure = null;
    this.observer?.disconnect();
  }

  /** Whether a zone is on screen: with its panel, or with windows docked in it. */
  protected has(zone: DockZone, panel: boolean): boolean {
    return !this.sceneOnly() && (panel || this.dock.windowsIn(zone).length > 0);
  }

  protected onResizing(resizing: boolean): void {
    this.resizing = resizing;
    if (!resizing) this.editor.requestCanvasResize();
  }

  private static boxOf(ref: ElementRef<HTMLElement>): Box {
    const { x, y, width, height } = ref.nativeElement.getBoundingClientRect();
    return { x, y, width, height };
  }
}
