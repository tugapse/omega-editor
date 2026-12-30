import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';

/** A kind to start from: its name and its picture (made by `scripts/species-images.mjs`). */
export interface PicturedKind {
  id: string;
  name: string;
  picture: string;
}

/** Kinds of a prop to start from, with a picture each. */
@Component({
  selector: 'editor-prop-kind-picker',
  imports: [InpectorTogglePanel],
  templateUrl: './kind-picker.html',
  styleUrls: ['../panels.scss', './kind-picker.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KindPicker {
  readonly title = input.required<string>();
  readonly kinds = input.required<readonly PicturedKind[]>();
  readonly current = input<string | null>(null);
  readonly hint = input('');
  /** What the button that brings back the one before says; none when there is none. */
  readonly backLabel = input('');
  readonly backHint = input('');
  readonly picked = output<string>();
  readonly back = output<void>();
}
