import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { SnapSubdivision } from '@editor/models/synth.types';
import { scoped } from '../../../../../i18n/i18n';
import { SoundMixerStateService } from '../../sound-mixer-state.service';
import { SoundMixerPlaybackService } from '../../sound-mixer.service';

const tr = scoped('editor.sound_mixer');

@Component({
  selector: 'app-mixer-toolbar',
  standalone: true,
  templateUrl: './mixer-toolbar.html',
  styleUrl: './mixer-toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MixerToolbarComponent {
  protected readonly tr = tr;
  protected readonly state = inject(SoundMixerStateService);
  protected readonly playback = inject(SoundMixerPlaybackService);

  @Input() hasActiveProject = false;
  @Input() isSavingAsset = false;

  @Output() play = new EventEmitter<void>();
  @Output() pause = new EventEmitter<void>();
  @Output() stop = new EventEmitter<void>();
  @Output() bpmChange = new EventEmitter<number>();
  @Output() copy = new EventEmitter<void>();
  @Output() paste = new EventEmitter<void>();
  @Output() duplicate = new EventEmitter<void>();
  @Output() deleteSelected = new EventEmitter<void>();
  @Output() savePattern = new EventEmitter<void>();
  @Output() exportWav = new EventEmitter<void>();
  @Output() saveWavAsset = new EventEmitter<void>();
  @Output() saveProject = new EventEmitter<void>();
  @Output() loadProjectFile = new EventEmitter<File>();
  @Output() loadDemo = new EventEmitter<string>();
  @Output() clearAll = new EventEmitter<void>();

  formatTimecode(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const cs = Math.floor((seconds % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  onBpmInput(e: Event): void {
    const val = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(val) && val >= 40 && val <= 240) {
      this.bpmChange.emit(val);
    }
  }

  onBpmChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    const val = Number(input.value);
    if (Number.isFinite(val)) {
      const clamped = Math.max(40, Math.min(240, Math.round(val)));
      input.value = String(clamped);
      this.bpmChange.emit(clamped);
    }
  }

  onSnapChange(e: Event): void {
    this.state.snapSubdivision.set(Number((e.target as HTMLSelectElement).value) as SnapSubdivision);
  }

  onZoomInput(e: Event): void {
    this.state.pixelsPerSecond.set(Number((e.target as HTMLInputElement).value));
  }

  onMasterInput(e: Event): void {
    this.state.masterVolume.set(Number((e.target as HTMLInputElement).value));
  }

  onProjectFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.loadProjectFile.emit(file);
  }
}
