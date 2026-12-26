import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AnimationTrack, TrackSampler } from 'omega-game-engine';
import { AnimationSession } from '../../../animation-session.service';
import { TrackRows } from '../track-row';

/** A track's value at the cursor. On its own, so that time going by does not check the lanes and their keys. */
@Component({
  selector: 'editor-track-value',
  template: '{{ text() }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackValueText {
  private readonly session = inject(AnimationSession);

  readonly track = input.required<AnimationTrack>();
  protected readonly text = computed(() => TrackRows.text(TrackSampler.sample(this.track(), this.session.time())));
}
