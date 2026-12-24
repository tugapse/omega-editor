import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { WindowService } from '@editor/shell/window/window.service';
import { CODE_WINDOW_KIND } from 'src/code-editor/code-window.guard';
import { EditorStateService } from './editor-state.service';

/** Goes from the scene to its project's code editor, on its own page. */
@Injectable({ providedIn: 'root' })
export class CodeNavigation {
  private readonly router = inject(Router);
  private readonly windows = inject(WindowService);
  private readonly state = inject(EditorStateService);

  open(): void {
    // Already in a window of its own.
    if (this.windows.focusKind(CODE_WINDOW_KIND)) return;
    const project = this.state.activeProject();
    if (!project) return;
    // The scene is in the URL too, so the way back survives a page reload.
    void this.router.navigate(['/code', project.id], { queryParams: project.scene ? { scene: project.scene } : {} });
  }
}
