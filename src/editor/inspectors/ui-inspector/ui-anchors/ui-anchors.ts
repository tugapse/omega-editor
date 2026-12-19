import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { UiAnchor, UiCanvas, UiRect } from 'omega-game-engine';
import { RectHistoryService } from '@editor/ui/rect-history.service';
import { scoped } from '../../../../i18n/i18n';
import { UiFields } from '../ui-fields';
import { Axis, RectAxis } from './rect-axis';

const tr = scoped('editor.inspectors.ui_inspector');

const PLACES: readonly UiAnchor[] = ['top-left', 'top', 'top-right', 'left', 'center', 'right', 'bottom-left', 'bottom', 'bottom-right'];
const STRETCHES: readonly UiAnchor[] = ['stretch-top', 'stretch-bottom', 'stretch-left', 'stretch-right', 'stretch'];

/** Where an element is: what it is anchored to, its place and its size. */
@Component({
  selector: 'editor-ui-anchors',
  templateUrl: './ui-anchors.html',
  styleUrls: ['../ui-inspector.scss', './ui-anchors.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class UiAnchors {
  protected readonly tr = tr;
  protected readonly places = PLACES;
  protected readonly stretches = STRETCHES;
  protected readonly round = UiFields.round;
  protected readonly margins = RectAxis.margins;
  protected readonly axes: readonly { axis: Axis; start: string; end: string }[] = [
    { axis: 'x', start: 'left', end: 'right' },
    { axis: 'y', start: 'top', end: 'bottom' },
  ];
  private readonly history = inject(RectHistoryService);

  @Input({ required: true }) rect!: UiRect;

  protected get current(): UiAnchor | null {
    return RectAxis.anchorOf(this.rect, [...PLACES, ...STRETCHES]);
  }

  /**
   * Anchors it somewhere else. It stays where it is; with Shift it goes there.
   */
  protected anchor(anchor: UiAnchor, event: MouseEvent): void {
    const room = UiCanvas.of(this.rect.parent)?.nodeOf(this.rect.parent)?.room;
    this.change((rect) => {
      if (event.shiftKey || !room) {
        rect.anchorTo(anchor);
        return;
      }
      const { min, max } = RectAxis.corners(anchor);
      rect.moveAnchors(min, max, room);
    });
  }

  protected setPoint(key: 'position' | 'size' | 'pivot', axis: Axis, event: Event): void {
    const value = UiFields.parse((event.target as HTMLInputElement).value);
    if (value !== null) this.change((rect) => (rect[key][axis] = value));
  }

  protected setMargin(axis: Axis, side: 'start' | 'end', event: Event): void {
    const value = UiFields.parse((event.target as HTMLInputElement).value);
    if (value !== null) this.change((rect) => RectAxis.setMargins(rect, axis, { ...RectAxis.margins(rect, axis), [side]: value }));
  }

  private change(edit: (rect: UiRect) => void): void {
    this.history.change(this.rect.parent, edit);
  }
}
