import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { ProjectSoundService } from '@editor/audio/project-sound.service';
import { WindowService } from '@editor/shell/window/window.service';
import { SOUND_LIMITS, SoundSettings } from 'src/runtime/sound-settings-reader';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.project_sound');

interface VolumeField {
  key: keyof SoundSettings;
  label: string;
  max: number;
}

/** The volumes a project's game starts with, how many sounds it plays at once, and its filter presets. */
@Component({
  selector: 'editor-project-sound-window',
  imports: [RangeFillDirective],
  templateUrl: './project-sound-window.html',
  styleUrl: './project-sound-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSoundWindow {
  protected readonly tr = tr;
  protected readonly sound = inject(ProjectSoundService);

  readonly volumes: VolumeField[] = [
    { key: 'master', label: tr('label.master'), max: SOUND_LIMITS.master[1] },
    { key: 'sfx', label: tr('label.sfx'), max: SOUND_LIMITS.sfx[1] },
    { key: 'music', label: tr('label.music'), max: SOUND_LIMITS.music[1] },
    { key: 'synth', label: tr('label.synth'), max: SOUND_LIMITS.synth[1] },
  ];
  readonly voices = SOUND_LIMITS.maxVoices;

  constructor() {
    // Tries again when the file could not be read before.
    void this.sound.whenReady();
  }

  percent(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  set(key: keyof SoundSettings, event: Event): void {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    if (Number.isFinite(value)) this.sound.set(key, value);
  }

  /** A typed number, put right when it is out of range. */
  type(key: keyof SoundSettings, event: Event): void {
    this.set(key, event);
    (event.target as HTMLInputElement).value = String(this.sound.settings()[key]);
    void this.sound.save();
  }

  /**
   * Opens the project's sound settings.
   * @param windows The window service.
   */
  static open(windows: WindowService): void {
    windows.openOnce({ component: ProjectSoundWindow, kind: 'project-sound', title: tr('title.window'), iconName: 'fa-volume-high', footer: '' });
  }
}
