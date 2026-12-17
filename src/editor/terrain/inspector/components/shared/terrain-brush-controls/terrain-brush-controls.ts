import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { BrushSettings } from 'omega-game-engine';
import { tr } from '../../../terrain-inspector.utils';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';

/**
 * @interface BrushChangeEvent
 * @description Defines the structure for an event emitted when a brush control value changes.
 */
export interface BrushChangeEvent {
  /** The key corresponding to the setting that was changed (e.g., 'radius', 'strength'). */
  key: keyof BrushSettings;
  /** The new numerical value for the specified setting. */
  value: number;
}

/**
 * @component TerrainBrushControls
 * @description Shared brush sliders (size, strength, hardness) used by Sculpt, Paint, and Plant brushes.
 * This component manages the UI inputs for brush parameters and emits change events.
 * @param {number} radius - The brush radius, defaulting to 10.
 * @param {number} strength - The brush strength, defaulting to 0.5.
 * @param {number} hardness - The brush hardness, defaulting to 0.35.
 */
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

  /**
   * Handles input events from the range sliders.
   * @param {keyof BrushSettings} key - The key of the brush setting being modified.
   * @param {Event} e - The DOM event object from the input element.
   */
  onInput(key: keyof BrushSettings, e: Event): void {
    const raw = Number((e.target as HTMLInputElement).value);
    const value = key === 'radius' ? raw : raw / 100;
    this.brushChange.emit({ key, value });
  }
}