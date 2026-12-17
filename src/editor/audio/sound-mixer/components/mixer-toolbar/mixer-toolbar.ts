import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { SnapSubdivision } from '@editor/audio/sound-mixer/synth.types';
import { scoped } from '../../../../../i18n/i18n';
import { SoundMixerStateService } from '../../sound-mixer-state.service';
import { SoundMixerPlaybackService } from '../../sound-mixer.service';

const tr = scoped('editor.sound_mixer');

/**
 * @description Toolbar component responsible for controlling the sound mixer functionality.
 * It exposes various controls for playback, tempo adjustment, snapping, and volume control.
 * @type {Component}
 */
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

  /**
   * @description Indicates whether the current project has active content.
   * @type {Input<boolean>}
   */
  @Input() hasActiveProject = false;
  /**
   * @description Indicates whether an asset is currently being saved.
   * @type {Input<boolean>}
   */
  @Input() isSavingAsset = false;

  /**
   * @description Event emitted when the play button is clicked.
   * @event {void}
   */
  @Output() play = new EventEmitter<void>();
  /**
   * @description Event emitted when the pause button is clicked.
   * @event {void}
   */
  @Output() pause = new EventEmitter<void>();
  /**
   * @description Event emitted when the stop button is clicked.
   * @event {void}
   */
  @Output() stop = new EventEmitter<void>();
  /**
   * @description Event emitted when the BPM value changes.
   * @event {number}
   */
  @Output() bpmChange = new EventEmitter<number>();
  /**
   * @description Event emitted when the copy action is triggered.
   * @event {void}
   */
  @Output() copy = new EventEmitter<void>();
  /**
   * @description Event emitted when the paste action is triggered.
   * @event {void}
   */
  @Output() paste = new EventEmitter<void>();
  /**
   * @description Event emitted when the duplicate action is triggered.
   * @event {void}
   */
  @Output() duplicate = new EventEmitter<void>();
  /**
   * @description Event emitted when the selected item is deleted.
   * @event {void}
   */
  @Output() deleteSelected = new EventEmitter<void>();
  /**
   * @description Event emitted when a pattern is saved.
   * @event {void}
   */
  @Output() savePattern = new EventEmitter<void>();
  /**
   * @description Event emitted when the WAV file is exported.
   * @event {void}
   */
  @Output() exportWav = new EventEmitter<void>();
  /**
   * @description Event emitted when a WAV asset is saved.
   * @event {void}
   */
  @Output() saveWavAsset = new EventEmitter<void>();
  /**
   * @description Event emitted when the entire project is saved.
   * @event {void}
   */
  @Output() saveProject = new EventEmitter<void>();
  /**
   * @description Event emitted when a project file is loaded.
   * @event {File}
   */
  @Output() loadProjectFile = new EventEmitter<File>();
  /**
   * @description Event emitted when a demo project is loaded by name/ID.
   * @event {string}
   */
  @Output() loadDemo = new EventEmitter<string>();
  /**
   * @description Event emitted when all current data is cleared.
   * @event {void}
   */
  @Output() clearAll = new EventEmitter<void>();

  /**
   * @description Formats a time value from seconds into MM:SS.cc format.
   * @param seconds The time in seconds.
   * @returns The formatted time string.
   */
  formatTimecode(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const cs = Math.floor((seconds % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  /**
   * @description Handles input change for BPM when the input element is used.
   * Validates that the value is a finite number between 40 and 240.
   * @param e The event object from the input change.
   * @returns {void}
   */
  onBpmInput(e: Event): void {
    const val = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(val) && val >= 40 && val <= 240) {
      this.bpmChange.emit(val);
    }
  }

  /**
   * @description Handles input change for BPM when the input element is used (with clamping).
   * Clamps the value between 40 and 240, updates the input field, and emits the change.
   * @param e The event object from the input change.
   * @returns {void}
   */
  onBpmChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    const val = Number(input.value);
    if (Number.isFinite(val)) {
      const clamped = Math.max(40, Math.min(240, Math.round(val)));
      input.value = String(clamped);
      this.bpmChange.emit(clamped);
    }
  }

  /**
   * @description Updates the snap subdivision state based on the selected value.
   * @param e The event object from the select element change.
   * @returns {void}
   */
  onSnapChange(e: Event): void {
    this.state.snapSubdivision.set(Number((e.target as HTMLSelectElement).value) as SnapSubdivision);
  }

  /**
   * @description Updates the pixels per second state based on the input value.
   * @param e The event object from the input change.
   * @returns {void}
   */
  onZoomInput(e: Event): void {
    this.state.pixelsPerSecond.set(Number((e.target as HTMLInputElement).value));
  }

  /**
   * @description Updates the master volume state based on the input value.
   * @param e The event object from the input change.
   * @returns {void}
   */
  onMasterInput(e: Event): void {
    this.state.masterVolume.set(Number((e.target as HTMLInputElement).value));
  }

  /**
   * @description Handles file selection for loading a project.
   * Clears the input value and emits the selected File object.
   * @param e The event object from the file input change.
   * @returns {void}
   */
  onProjectFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.loadProjectFile.emit(file);
  }
}