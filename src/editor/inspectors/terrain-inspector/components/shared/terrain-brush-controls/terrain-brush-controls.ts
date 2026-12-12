import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { BrushSettings } from 'omega-game-engine';
import { tr } from '../../../terrain-inspector.utils';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

export interface BrushChangeEvent {
  key: keyof BrushSettings;
  value: number;
}

/** Shared brush sliders (size, strength, hardness) used by Sculpt, Paint, and Plant brushes. */
@Component({
  selector: 'editor-terrain-brush-controls',
  imports: [RangeFillDirective],
  templateUrl: './terrain-brush-controls.html',
  styleUrl: './terrain-brush-controls.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerrainBrushControls {
  protected readonly tr = tr;

  @Input() radius = 10;
  @Input() strength = 0.5;
  @Input() hardness = 0.35;
  @Output() brushChange = new EventEmitter<BrushChangeEvent>();

  onInput(key: keyof BrushSettings, e: Event): void {
    const raw = Number((e.target as HTMLInputElement).value);
    const value = key === 'radius' ? raw : raw / 100;
    this.brushChange.emit({ key, value });
  }
}
