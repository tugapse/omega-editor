import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface ChipToggleItem {
  label: string;
  active: boolean;
  disabled?: boolean;
  title?: string;
}

/** Multi-select toggle chip list used for filtering layers, biomes, or tags inside inspectors. */
@Component({
  selector: 'editor-chip-toggle-list',
  templateUrl: './chip-toggle-list.html',
  styleUrl: './chip-toggle-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipToggleList {
  @Input() items: ChipToggleItem[] = [];
  @Input() listTitle = '';
  @Output() toggleIndex = new EventEmitter<number>();
}
