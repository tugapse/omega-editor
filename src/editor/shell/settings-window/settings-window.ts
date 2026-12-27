import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ProjectSoundWindow } from '@editor/audio/project-sound-window/project-sound-window';
import { ProjectSettingsWindow } from '@editor/project/project-settings-window/project-settings-window';
import { InputSettingsPage } from '@editor/project/input-settings/input-settings-page';
import { EngineQualityWindow } from '@editor/quality/engine-quality-window/engine-quality-window';
import { scoped } from '../../../i18n/i18n';
import { McpTokensSection } from './mcp-tokens-section/mcp-tokens-section';
import { SettingsSection, SettingsSectionId } from './settings-section.service';
import { ViewportCameraSection } from './viewport-camera-section/viewport-camera-section';
import { VisualScriptingSection } from './visual-scripting-section/visual-scripting-section';

const tr = scoped('editor.settings_window');

interface SectionGroup {
  label: string;
  sections: { id: SettingsSectionId; label: string; icon: string }[];
}

/** All the settings in one window: the editor's, the project's and the engine's, a page each. */
@Component({
  selector: 'editor-settings-window',
  imports: [EngineQualityWindow, InputSettingsPage, McpTokensSection, ProjectSettingsWindow, ProjectSoundWindow, ViewportCameraSection, VisualScriptingSection],
  templateUrl: './settings-window.html',
  styleUrl: './settings-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsWindow {
  protected readonly section = inject(SettingsSection).current;

  protected readonly groups: SectionGroup[] = [
    {
      label: tr('title.editor'),
      sections: [
        { id: 'viewportCamera', label: tr('section.viewport_camera'), icon: 'fa-video' },
        { id: 'visualScripting', label: tr('section.visual_scripting'), icon: 'fa-code-branch' },
        { id: 'mcpTokens', label: tr('section.mcp_tokens'), icon: 'fa-key' },
      ],
    },
    {
      label: tr('title.project'),
      sections: [
        { id: 'project', label: tr('section.project'), icon: 'fa-sliders' },
        { id: 'projectSound', label: tr('section.project_sound'), icon: 'fa-volume-high' },
        { id: 'projectInput', label: tr('section.project_input'), icon: 'fa-gamepad' },
      ],
    },
    {
      label: tr('title.engine'),
      sections: [{ id: 'engineQuality', label: tr('section.engine_quality'), icon: 'fa-gauge-high' }],
    },
  ];
}
