import { Injectable, signal } from '@angular/core';
import type { ProjectResponse } from 'src/app/api/models/omega-api.models';

/** What the Editor component does and knows that its menus need. */
export interface EditorHost {
  readonly playing: boolean;
  readonly isPaused: boolean;
  readonly isFullScreen: boolean;
  saveSceneToApi(): Promise<void>;
  toggleFullscreen(): void;
}

/** Lets the menus reach the open Editor. */
@Injectable({ providedIn: 'root' })
export class EditorHostService {
  /** The open editor; null outside it. */
  host: EditorHost | null = null;
  /** The project whose Build dialog is open over the editor. */
  readonly building = signal<ProjectResponse | null>(null);
}
