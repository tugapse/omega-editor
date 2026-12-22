import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { SpriteAnimatorBehaviour, SpriteClip } from 'omega-game-engine';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { scoped } from '../../../i18n/i18n';
import { FrameList } from './frame-list';

const tr = scoped('editor.inspectors.sprite_animator_inspector');

/** The clips of a sprite animator: name, frames, speed and looping of each, and the one it starts with. */
@Component({
  selector: 'editor-sprite-animator-inspector',
  imports: [BehaviourPanel],
  templateUrl: './sprite-animator-inspector.html',
  styleUrls: ['../settings/settings.scss', './sprite-animator-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SpriteAnimatorInspector {
  protected readonly tr = tr;
  protected animator!: SpriteAnimatorBehaviour;
  /** Clips whose frames text does not read, by clip: shown in red until fixed. */
  protected readonly badFrames = new Set<SpriteClip>();

  @Input({ required: true }) set behaviour(animator: SpriteAnimatorBehaviour) {
    this.animator = animator;
    this.badFrames.clear();
  }

  protected frames(clip: SpriteClip): string {
    return FrameList.format(clip.frames);
  }

  protected add(): void {
    const names = new Set(this.animator.clips.map((c) => c.name));
    let name = tr('label.new_clip'), n = 2;
    while (names.has(name)) name = `${tr('label.new_clip')} ${n++}`;
    this.animator.clips = [...this.animator.clips, { name, frames: [0], fps: 10, loop: true }];
  }

  protected remove(clip: SpriteClip): void {
    this.animator.clips = this.animator.clips.filter((c) => c !== clip);
    if (this.animator.defaultClip === clip.name) this.animator.defaultClip = '';
  }

  protected rename(clip: SpriteClip, event: Event): void {
    const name = (event.target as HTMLInputElement).value.trim();
    if (!name) return;
    if (this.animator.defaultClip === clip.name) this.animator.defaultClip = name;
    clip.name = name;
  }

  protected setFrames(clip: SpriteClip, event: Event): void {
    const frames = FrameList.parse((event.target as HTMLInputElement).value);
    if (!frames) {
      this.badFrames.add(clip);
      return;
    }
    this.badFrames.delete(clip);
    clip.frames = frames;
  }

  protected setFps(clip: SpriteClip, event: Event): void {
    const fps = Number((event.target as HTMLInputElement).value);
    if (fps > 0) clip.fps = fps;
  }

  protected setLoop(clip: SpriteClip, event: Event): void {
    clip.loop = (event.target as HTMLInputElement).checked;
  }

  protected setDefault(event: Event): void {
    this.animator.defaultClip = (event.target as HTMLSelectElement).value;
  }

  protected setSpeed(event: Event): void {
    const speed = Number((event.target as HTMLInputElement).value);
    if (speed >= 0) this.animator.speed = speed;
  }
}
