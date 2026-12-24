import { inject, Injectable } from '@angular/core';
import { EngineQualityService } from '@editor/quality/engine-quality.service';
import { WindowService } from '@editor/shell/window/window.service';
import { VERSIONS } from 'src/app/versions';
import { scoped } from '../../../i18n/i18n';
import { SettingsSection, SettingsSectionId } from './settings-section.service';
import { SettingsWindow } from './settings-window';

const tr = scoped('editor.editor_main_menu');

/** Opens the Settings window, on the page asked for. */
@Injectable({ providedIn: 'root' })
export class SettingsNavigation {
  private readonly windows = inject(WindowService);
  private readonly section = inject(SettingsSection);
  private readonly quality = inject(EngineQualityService);

  /** Without a page, on the last one seen. */
  open(section?: SettingsSectionId): void {
    if (section) this.section.current.set(section);
    this.windows.openOnce({
      component: SettingsWindow, kind: 'settings', title: tr('window.settings'), iconName: 'fa-gear',
      footer: tr('menu.editor_version', { version: VERSIONS.editor }),
    });
  }

  /** On the project's quality profiles. */
  openQualityProfiles(): void {
    this.quality.mode.set('profile');
    this.open('engineQuality');
  }
}
