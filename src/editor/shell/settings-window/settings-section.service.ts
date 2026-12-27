import { Injectable, signal } from '@angular/core';

/** A page of the Settings window. */
export type SettingsSectionId = 'viewportCamera' | 'visualScripting' | 'mcpTokens' | 'project' | 'projectSound' | 'projectInput' | 'engineQuality';

/** The page the Settings window shows; it opens again where it was. */
@Injectable({ providedIn: 'root' })
export class SettingsSection {
  readonly current = signal<SettingsSectionId>('viewportCamera');
}
