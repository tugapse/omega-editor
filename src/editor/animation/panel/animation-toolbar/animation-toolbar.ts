import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { KeyEase, TrackSampler } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';
import { AnimationSession } from '../../animation-session.service';
import { ClipEdits } from '../../model/clip-edits';
import { ModelClipPicker } from '../model-clip-picker/model-clip-picker';

const tr = scoped('editor.animation.panel.animation_toolbar');

/** Which clip, playing it, recording, and the settings of the clip and of the selected keys. */
@Component({
  selector: 'editor-animation-toolbar',
  imports: [ModelClipPicker],
  templateUrl: './animation-toolbar.html',
  styleUrl: './animation-toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimationToolbar {
  protected readonly tr = tr;
  protected readonly session = inject(AnimationSession);
  protected readonly eases = TrackSampler.eases;

  /** The ease of the selected keys; empty when they have different ones. */
  protected readonly ease = computed<KeyEase | ''>(() => {
    const clip = this.session.clip(), refs = this.session.selection();
    if (!clip) return '';
    const eases = new Set(refs.map((r) => ClipEdits.keyAt(ClipEdits.track(clip, r.track), r.time)?.ease));
    return eases.size === 1 ? ([...eases][0] ?? '') : '';
  });

  protected openClip(event: Event): void {
    void this.session.open((event.target as HTMLSelectElement).value);
  }

  protected setFrame(event: Event): void {
    const input = event.target as HTMLInputElement, frame = Number(input.value);
    if (Number.isFinite(frame)) this.session.seek(frame / (this.session.clip()?.fps ?? 60));
    input.value = String(this.session.frame());
  }

  protected setDuration(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.session.setDuration(Number(input.value));
    // It is not shorter than its last key.
    input.value = String(this.session.clip()?.duration ?? '');
  }

  protected setFps(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.session.setFps(Number(input.value));
    input.value = String(this.session.clip()?.fps ?? '');
  }

  protected setEase(event: Event): void {
    const ease = (event.target as HTMLSelectElement).value as KeyEase | '';
    if (ease) this.session.setEase(ease);
  }
}
