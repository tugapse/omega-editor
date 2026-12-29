import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { tr } from '../prop-creator.utils';

/** How a save is going. */
export interface SaveProgress {
  phase: 'saving' | 'saved' | 'failed';
  /** What is being saved, where it was saved, or why it was not. */
  text: string;
}

/**
 * How a save is going, in a box over the middle of the window. Nothing under
 * it can be changed meanwhile; a failure stays until it is closed.
 */
@Component({
  selector: 'editor-prop-saving-box',
  templateUrl: './saving-box.html',
  styleUrl: './saving-box.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SavingBox {
  protected readonly tr = tr;
  readonly progress = input.required<SaveProgress>();
  readonly closed = output<void>();
}
