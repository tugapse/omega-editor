import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AudioRolloff, SpatialAudio } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspectors.audio_inspector');

/** The drawing's size, in its own units. */
export const CURVE_WIDTH = 200;
export const CURVE_HEIGHT = 48;
const STEPS = 80;

/** A small drawing of how an emitter's volume falls with the distance. */
@Component({
  selector: 'editor-distance-curve',
  templateUrl: './distance-curve.html',
  styleUrl: './distance-curve.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DistanceCurve {
  protected readonly tr = tr;
  readonly width = CURVE_WIDTH;
  readonly height = CURVE_HEIGHT;

  @Input() min = 1;
  @Input() max = 50;
  @Input() rolloff: AudioRolloff = 'natural';

  get points(): string {
    return DistanceCurve.curve(this.min, this.max, this.rolloff);
  }

  /**
   * The line of an emitter's volume by distance, from the emitter to a little past its maximum distance.
   * @returns The points of an SVG polyline.
   */
  static curve(min: number, max: number, rolloff: AudioRolloff): string {
    const end = Math.max(min, max, 1e-3) * 1.05;
    const points: string[] = [];
    for (let i = 0; i <= STEPS; i++) {
      const gain = SpatialAudio.distanceGain((i / STEPS) * end, min, max, rolloff);
      points.push(`${((i / STEPS) * CURVE_WIDTH).toFixed(1)},${((1 - gain) * CURVE_HEIGHT).toFixed(1)}`);
    }
    return points.join(' ');
  }
}
