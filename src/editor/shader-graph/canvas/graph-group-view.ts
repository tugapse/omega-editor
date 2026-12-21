import { AfterViewChecked, ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { GraphGroup } from '../model/graph-types';
import { Box, GROUP_HEADER } from './node-layout';
import { tr } from '../shader-graph.i18n';

/**
 * A group's frame on the canvas, behind its nodes. Only the title bar takes
 * the pointer: dragging it moves the group's nodes, a double click renames
 * it. The rest of the frame lets presses through to the canvas.
 */
@Component({
  selector: 'editor-graph-group-view',
  templateUrl: './graph-group-view.html',
  styleUrl: './graph-group-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.left.px]': 'box().x',
    '[style.top.px]': 'box().y',
    '[style.width.px]': 'box().width',
    '[style.height.px]': 'box().height',
    '[class.selected]': 'selected()',
  },
})
export class GraphGroupView implements AfterViewChecked {
  protected readonly tr = tr;
  protected readonly headerHeight = GROUP_HEADER;
  readonly group = input.required<GraphGroup>();
  readonly box = input.required<Box>();
  /** All its nodes are selected. */
  readonly selected = input(false);
  /** Its title is being edited. */
  readonly editing = input(false);

  readonly grab = output<PointerEvent>();
  readonly startRename = output<void>();
  /** The new title, or null when the edit was given up. */
  readonly renamed = output<string | null>();

  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private focused = false;

  ngAfterViewChecked(): void {
    const field = this.field()?.nativeElement;
    if (field && !this.focused) {
      this.focused = true;
      field.focus();
      field.select();
    } else if (!field) {
      this.focused = false;
    }
  }

  protected press(event: PointerEvent): void {
    if (event.button !== 0 || this.editing()) return;
    event.stopPropagation();
    this.grab.emit(event);
  }

  protected onKey(event: KeyboardEvent, value: string): void {
    event.stopPropagation();
    if (event.key === 'Enter') this.renamed.emit(value);
    else if (event.key === 'Escape') this.renamed.emit(null);
  }

  protected onBlur(value: string): void {
    if (this.editing()) this.renamed.emit(value);
  }
}
