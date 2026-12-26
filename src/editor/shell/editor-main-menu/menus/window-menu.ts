import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { CodeNavigation } from '@editor/core/code-navigation.service';
import { WindowService } from '@editor/shell/window/window.service';
import { WindowContents } from '@editor/shell/window/window-contents.service';
import { PopOutService } from '@editor/shell/pop-out/pop-out.service';
import { CodeWorkspaceComponent } from 'src/code-editor/editor/code-editor.component';
import { scoped } from '../../../../i18n/i18n';
import { PackageLibraryWindow } from '@editor/assets/packages/library-window/library-window';
import { SoundMixerComponent } from '@editor/audio/sound-mixer/sound-mixer';
import { PanelsService } from '../panels.service';
import { SettingsNavigation } from '@editor/shell/settings-window/settings-navigation.service';

const tr = scoped('editor.editor_main_menu');

/** The editor's other places: the bottom panel's tabs, the code, and the floating windows. */
@Injectable({ providedIn: 'root' })
export class WindowMenu {
  private readonly windows = inject(WindowService);
  private readonly contents = inject(WindowContents);
  private readonly popOut = inject(PopOutService);
  private readonly settings = inject(SettingsNavigation);
  private readonly panels = inject(PanelsService);
  private readonly code = inject(CodeNavigation);

  items(): MenuNode[] {
    return [
      { id: 'assets', label: tr('menu.asset_explorer'), icon: 'fa-folder', run: () => this.panels.showAssets() },
      { id: 'packages', label: tr('menu.package_library'), icon: 'fa-box-open', run: () => PackageLibraryWindow.open(this.windows) },
      { id: 'console', label: tr('menu.console'), icon: 'fa-terminal', run: () => this.panels.showConsole() },
      { id: 'animation', label: tr('menu.animation'), icon: 'fa-person-running', run: () => this.panels.showAnimation() },
      { id: 'code', label: tr('menu.code_editor'), icon: 'fa-code', run: () => this.code.open() },
      { id: 'code-window', label: tr('menu.code_editor_window'), icon: 'fa-arrow-up-right-from-square', run: () => CodeWorkspaceComponent.openWindow(this.windows, this.popOut) },
      { id: 'project-sound', label: tr('menu.project_sound'), icon: 'fa-volume-high', separatorBefore: true, run: () => this.settings.open('projectSound') },
      {
        id: 'mixer', label: tr('menu.sound_mixer'), icon: 'fa-sliders',
        run: () => this.windows.openOnce({ component: SoundMixerComponent, kind: 'mixer', title: tr('window.sounds_mixer'), iconName: 'fa-sliders', footer: '' }),
      },
      { id: 'project-settings', label: tr('menu.project_settings'), icon: 'fa-sliders', run: () => this.settings.open('project') },
      { id: 'project-input', label: tr('menu.project_input'), icon: 'fa-gamepad', run: () => this.settings.open('projectInput') },
      { id: 'quality', label: tr('menu.engine_quality'), icon: 'fa-gauge-high', run: () => this.settings.open('engineQuality') },
      { id: 'close-all', label: tr('menu.close_windows'), icon: 'fa-xmark', separatorBefore: true, disabled: !this.windows.count, run: () => this.contents.closeAll() },
    ];
  }
}
