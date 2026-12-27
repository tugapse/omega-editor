import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HEADER_HEIGHT, NODE_WIDTH, ROW_HEIGHT } from './geometry';

/** Port visual kind: execution flow arrow or data dot. */
export type PortKind = 'data' | 'exec';

/** A port as rendered on a node card. */
export interface PortView {
  id: string;
  label: string;
  color: string;
  kind: PortKind;
  linked: boolean;
  /** Inline value hint for unlinked inputs. */
  hint: string;
}

/** A node card's view model. */
export interface CanvasNodeView {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  accent: string;
  category: string;
  problem: string | null;
  inputs: readonly PortView[];
  outputs: readonly PortView[];
}

/** A pointer press on a node's port. */
export interface PortPress {
  event: PointerEvent;
  node: string;
  port: string;
  side: 'in' | 'out';
  kind: PortKind;
}

/**
 * Generic node card on a graph canvas: header, inputs (left), outputs (right),
 * supporting both data dots and execution flow pins.
 */
@Component({
  selector: 'editor-ng-node-view',
  templateUrl: './graph-node-view.html',
  styleUrl: './graph-node-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.left.px]': 'view().x',
    '[style.top.px]': 'view().y',
    '[style.width.px]': 'view().width || defaultWidth',
    '[style.height.px]': 'view().height',
    '[style.--accent]': 'view().accent',
    '[class.selected]': 'selected()',
    '[class.problem]': '!!view().problem',
    '[attr.title]': 'view().problem',
    '[attr.data-category]': 'view().category',
    '[attr.data-node-id]': 'view().id',
  },
})
export class SharedGraphNodeView {
  readonly view = input.required<CanvasNodeView>();
  readonly selected = input(false);

  readonly grab = output<PointerEvent>();
  readonly portPress = output<PortPress>();

  protected readonly defaultWidth = NODE_WIDTH;
  protected readonly headerHeight = HEADER_HEIGHT;
  protected readonly rowHeight = ROW_HEIGHT;

  protected press(event: PointerEvent, port: string, side: 'in' | 'out', kind: PortKind): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.portPress.emit({ event, node: this.view().id, port, side, kind });
  }

  protected grabHeader(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.grab.emit(event);
  }
}
