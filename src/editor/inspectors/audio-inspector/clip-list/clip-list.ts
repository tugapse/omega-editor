import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { AudioChoice, AudioSlot } from '@editor/inspectors/audio-slot/audio-slot';
import { AudioPreviewService } from '@editor/services/audio-preview.service';
import { AudioClip, AudioEmitterBehaviour } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';
import { AudioEntities } from '@editor/scene/audio-entity';
import { TextureRefs } from '@editor/scene/texture-refs';

const tr = scoped('editor.inspectors.audio_inspector');

/** An emitter's sounds: their files, the names scripts use, and ▶ to hear each with the emitter's filters. */
@Component({
  selector: 'editor-clip-list',
  imports: [AudioSlot],
  templateUrl: './clip-list.html',
  styleUrl: './clip-list.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClipList {
  protected readonly tr = tr;
  private readonly preview = inject(AudioPreviewService);
  private readonly explorer = inject(AssetsExplorerService);

  @Input({ required: true }) emitter!: AudioEmitterBehaviour;

  add(choice: AudioChoice): void {
    this.emitter.clips.push({ name: AudioEntities.clipName(choice.name), uri: TextureRefs.uri(choice.id) });
  }

  /** Another file for a clip. Its name follows, unless somebody chose it. */
  replace(clip: AudioClip, choice: AudioChoice, before: string): void {
    if (!clip.name || clip.name === AudioEntities.clipName(before)) clip.name = AudioEntities.clipName(choice.name);
    clip.uri = TextureRefs.uri(choice.id);
  }

  remove(clip: AudioClip): void {
    if (this.isPlaying(clip)) this.preview.stop();
    this.emitter.clips = this.emitter.clips.filter((c) => c !== clip);
  }

  rename(clip: AudioClip, event: Event): void {
    clip.name = (event.target as HTMLInputElement).value.trim();
  }

  isPlaying(clip: AudioClip): boolean {
    return this.preview.playing() === this.key(clip);
  }

  async listen(clip: AudioClip): Promise<void> {
    const ok = await this.preview.toggle(clip.uri, this.emitter, this.key(clip));
    if (!ok) this.explorer.notify(tr('error.cannot_play', { name: clip.name }), 'error');
  }

  private key(clip: AudioClip): string {
    return `${this.emitter.uuid}|${clip.uri}`;
  }
}
