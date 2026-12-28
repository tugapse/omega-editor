import { isSampler } from '../model/port-types';
import { nodeLabel, portLabel } from '../nodes/node-description';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { GraphNode, PortType } from '../model/graph-types';
import { NodeRegistry } from '../nodes/node-registry';
import { PortDef } from '../nodes/node-definition';
import { tr } from '../shader-graph.i18n';
import { HEADER_HEIGHT, ROW_HEIGHT, nodeHeight, nodeWidth, visibleInputs } from './node-layout';
import { PORT_COLORS } from './port-colors';
import { NodePreviewView } from './node-preview-view';
import { isReroute } from '../nodes/reroute-node';
import { isPreviewNode, previewCollapsed } from '../nodes/preview-node';
import { formatValue } from '../properties/value-format';

/** A port as the node shows it. */
interface PortView {
  id: string;
  label: string;
  color: string;
  linked: boolean;
  /** The value of an unlinked input ("0.5"), when it has one. */
  hint: string;
}

/** A press on a node's port, for the canvas to start or move a link. */
export interface PortPress {
  event: PointerEvent;
  node: string;
  port: string;
  side: 'in' | 'out';
}

/**
 * One node on the canvas: its header, its ports and their values. It only
 * shows and reports presses; the canvas moves and links.
 */
@Component({
  selector: 'editor-graph-node-view',
  templateUrl: './graph-node-view.html',
  styleUrl: './graph-node-view.scss',
  imports: [NodePreviewView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.left.px]': 'node().x',
    '[style.top.px]': 'node().y',
    '[style.width.px]': 'width()',
    '[class.small]': 'small()',
    '[style.height.px]': 'height()',
    '[class.selected]': 'selected()',
    '[class.problem]': '!!problem()',
    '[attr.title]': 'problem()',
    '[attr.data-category]': 'def()?.category',
    '[attr.data-node-id]': 'node().id',
  },
})
export class GraphNodeView {
  protected readonly tr = tr;
  readonly node = input.required<GraphNode>();
  readonly selected = input(false);
  /** The problem the compiler found on it, already in words. */
  readonly problem = input<string | null>(null);
  /** Linked inputs, by port id. */
  readonly linkedInputs = input<ReadonlySet<string>>(new Set());
  /** Resolved port types, by "node:port". */
  readonly portTypes = input<ReadonlyMap<string, PortType>>(new Map());

  readonly grab = output<PointerEvent>();
  readonly portPress = output<PortPress>();
  /** A Preview node's fold button was pressed. */
  readonly fold = output<void>();

  protected readonly width = computed(() => nodeWidth(this.node()));
  /** A dot a link goes through: no header, no names. */
  protected readonly small = computed(() => isReroute(this.node()));
  protected readonly headerHeight = HEADER_HEIGHT;
  protected readonly rowHeight = ROW_HEIGHT;
  protected readonly def = computed(() => NodeRegistry.forNode(this.node()));
  protected readonly height = computed(() => nodeHeight(this.node()));
  /** A Preview node: it has a picture, maybe folded away. */
  protected readonly preview = computed(() => isPreviewNode(this.node()));
  protected readonly collapsed = computed(() => previewCollapsed(this.node()));

  protected readonly title = computed(() => {
    const def = this.def();
    if (!def) return tr('node.unknown', { type: this.node().type });
    const name = def.category === 'property' ? String(this.node().values['name'] ?? '').trim() : '';
    return name ? `${nodeLabel(def)}: ${name}` : nodeLabel(def);
  });

  protected readonly inputs = computed<PortView[]>(() => {
    const def = this.def();
    if (!def) return [];
    return visibleInputs(this.node(), def).map((p) => this.view(p, 'in'));
  });

  protected readonly outputs = computed<PortView[]>(() => (this.def()?.outputs ?? []).map((p) => this.view(p, 'out')));

  private view(port: PortDef, side: 'in' | 'out'): PortView {
    const type = this.portTypes().get(`${this.node().id}:${port.id}`) ?? (port.type === 'dynamic' ? 'float' : port.type);
    const linked = side === 'in' && this.linkedInputs().has(port.id);
    const own = this.node().values[port.id];
    const hint = side === 'in' && !linked && !port.implicit && !isSampler(port.type)
      ? formatValue(Array.isArray(own) ? own : port.default ?? [])
      : '';
    return { id: port.id, label: portLabel(port), color: PORT_COLORS[type], linked, hint };
  }

  protected press(event: PointerEvent, port: string, side: 'in' | 'out'): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.portPress.emit({ event, node: this.node().id, port, side });
  }

  protected pressFold(event: PointerEvent): void {
    event.stopPropagation();
    if (event.button === 0) this.fold.emit();
  }

  protected grabHeader(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.grab.emit(event);
  }
}
