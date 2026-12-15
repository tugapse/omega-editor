import { ChangeDetectionStrategy, Component, inject, Input, OnDestroy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';
import { AudioPreviewService } from '@editor/services/audio-preview.service';
import { EditorService } from '@editor/services/editor.service';
import { AudioBus, AudioEmitterBehaviour, AudioListenerBehaviour, AudioRolloff, ListenerOrientation } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { ClipList } from './clip-list/clip-list';
import { DistanceCurve } from './distance-curve/distance-curve';
import { FilterList } from './filter-list/filter-list';

const tr = scoped('editor.inspectors.audio_inspector');

type Choices<T> = { id: T; label: string }[];
type EmitterNumber = 'volume' | 'pitch' | 'pitchVariation' | 'spatial' | 'minDistance' | 'maxDistance' | 'coneInner' | 'coneOuter' | 'coneVolume' | 'reverb';
type EmitterSwitch = 'loop' | 'playOnStart' | 'cone';

/** The inspector of the audio behaviours: an emitter's sounds, place and filters, or a listener. */
@Component({
  selector: 'editor-audio-inspector',
  imports: [InpectorTogglePanel, Icon, RangeFillDirective, ClipList, DistanceCurve, FilterList],
  templateUrl: './audio-inspector.html',
  styleUrl: './audio-inspector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AudioInspector implements OnDestroy {
  protected readonly tr = tr;
  private readonly editorService = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly preview = inject(AudioPreviewService);

  @Input({ required: true }) behaviour!: AudioEmitterBehaviour | AudioListenerBehaviour;

  readonly buses: Choices<AudioBus> = [
    { id: 'sfx', label: tr('label.bus_sfx') },
    { id: 'music', label: tr('label.bus_music') },
    { id: 'synth', label: tr('label.bus_synth') },
  ];
  readonly rolloffs: Choices<AudioRolloff> = [
    { id: 'natural', label: tr('label.rolloff_natural') },
    { id: 'linear', label: tr('label.rolloff_linear') },
    { id: 'none', label: tr('label.rolloff_none') },
  ];
  readonly orientations: Choices<ListenerOrientation> = [
    { id: 'camera', label: tr('label.orientation_camera') },
    { id: 'entity', label: tr('label.orientation_entity') },
  ];

  get emitter(): AudioEmitterBehaviour | null {
    return this.behaviour instanceof AudioEmitterBehaviour ? this.behaviour : null;
  }

  get listener(): AudioListenerBehaviour | null {
    return this.behaviour instanceof AudioListenerBehaviour ? this.behaviour : null;
  }

  get title(): string {
    return this.emitter ? tr('title.emitter') : tr('title.listener');
  }

  /** The name of the listener that counts, when it is another one. */
  get otherListener(): string | null {
    for (const entity of this.behaviour.parent?.scene?.objects ?? []) {
      if (!entity.active) continue;
      const listener = entity.getBehaviours(AudioListenerBehaviour).find((l) => l.active);
      if (listener) return listener === this.behaviour ? null : entity.name;
    }
    return null;
  }

  setNumber(key: EmitterNumber, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (this.emitter && Number.isFinite(value)) this.emitter[key] = Math.max(0, value);
  }

  toggle(key: EmitterSwitch): void {
    if (this.emitter) this.emitter[key] = !this.emitter[key];
  }

  setBus(event: Event): void {
    if (this.emitter) this.emitter.bus = (event.target as HTMLSelectElement).value as AudioBus;
  }

  setRolloff(event: Event): void {
    if (this.emitter) this.emitter.rolloff = (event.target as HTMLSelectElement).value as AudioRolloff;
  }

  setListenerVolume(event: Event): void {
    if (this.listener) this.listener.volume = Number((event.target as HTMLInputElement).value);
  }

  setOrientation(event: Event): void {
    if (this.listener) this.listener.orientation = (event.target as HTMLSelectElement).value as ListenerOrientation;
  }

  /** As a part of one, for people: 0.5 → 50%. */
  percent(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  remove(): void {
    this.confirmation
      .confirm({
        title: tr('button.remove'),
        message: tr('question.remove', { name: this.title }),
        confirmText: tr('button.remove'),
        cancelText: tr('button.cancel'),
      })
      .subscribe((ok) => {
        if (!ok) return;
        this.behaviour.parent?.removeBehaviour(this.behaviour);
        this.editorService.onSceneUpdated.emit(this.editorService.scene);
      });
  }

  /** Another entity is selected: what was being heard belonged to this one. */
  ngOnDestroy(): void {
    if (this.preview.playing()?.startsWith(this.behaviour.uuid)) this.preview.stop();
  }
}
