import { ProjectSettingsWindow } from '@editor/project/project-settings-window/project-settings-window';
import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorStateService } from '@editor/core/editor-state.service';
import { WindowService } from '@editor/shell/window/window.service';
import { scoped } from '../../../../i18n/i18n';
import { SoundMixerComponent } from '@editor/audio/sound-mixer/sound-mixer';
import { PanelsService } from '../panels.service';
import { EngineQualityWindow } from '@editor/quality/engine-quality-window/engine-quality-window';
import { ProjectSoundWindow } from '@editor/audio/project-sound-window/project-sound-window';

const tr = scoped('editor.editor_main_menu');

/** The editor's other places: the bottom panel's tabs, the code, and the floating windows. */
@Injectable({ providedIn: 'root' })
export class WindowMenu {
  private readonly windows = inject(WindowService);
  private readonly panels = inject(PanelsService);
  private readonly state = inject(EditorStateService);

  items(): MenuNode[] {
    return [
      { id: 'assets', label: tr('menu.asset_explorer'), icon: 'fa-folder', run: () => this.panels.showAssets() },
      { id: 'console', label: tr('menu.console'), icon: 'fa-terminal', run: () => this.panels.showConsole() },
      { id: 'animation', label: tr('menu.animation'), icon: 'fa-person-running', run: () => this.panels.showAnimation() },
      { id: 'code', label: tr('menu.code_editor'), icon: 'fa-code', run: () => this.state.setCentralView('code') },
      { id: 'project-sound', label: tr('menu.project_sound'), icon: 'fa-volume-high', separatorBefore: true, run: () => ProjectSoundWindow.open(this.windows) },
      {
        id: 'mixer', label: tr('menu.sound_mixer'), icon: 'fa-sliders',
        run: () => this.windows.openOnce({ component: SoundMixerComponent, title: tr('window.sounds_mixer'), iconName: 'fa-sliders', footer: '' }),
      },
      { id: 'project-settings', label: tr('menu.project_settings'), icon: 'fa-sliders', run: () => ProjectSettingsWindow.open(this.windows) },
      { id: 'quality', label: tr('menu.engine_quality'), icon: 'fa-gauge-high', run: () => EngineQualityWindow.open(this.windows) },
      { id: 'close-all', label: tr('menu.close_windows'), icon: 'fa-xmark', separatorBefore: true, disabled: !this.windows.count, run: () => this.windows.closeAll() },
    ];
  }
}
