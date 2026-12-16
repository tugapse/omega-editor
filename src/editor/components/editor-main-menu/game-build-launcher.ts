import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { EditorHostService } from '@editor/services/editor-host.service';
import { EditorStateService } from '@editor/services/editor-state.service';
import { SceneDirtyService } from '@editor/services/scene-dirty.service';
import { ToastService } from '@editor/services/toast.service';
import { ProjectService } from 'src/app/api/services/project.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.editor_main_menu');

/** Opens the Build dialog over the editor, for the open project. */
@Injectable({ providedIn: 'root' })
export class GameBuildLauncher {
  private readonly projects = inject(ProjectService);
  private readonly state = inject(EditorStateService);
  private readonly host = inject(EditorHostService);
  private readonly dirty = inject(SceneDirtyService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly toast = inject(ToastService);

  async open(): Promise<void> {
    const id = this.state.activeProject()?.id;
    if (!id) return;
    // The build reads the project as it is saved.
    if (this.dirty.dirty() && !(await this.explorer.ask(tr('title.unsaved_build'), tr('question.unsaved_build'), tr('button.build_anyway')))) return;
    try {
      this.host.building.set(await firstValueFrom(this.projects.getProjectById(id)));
    } catch (err) {
      console.error(err);
      this.toast.show(tr('error.project_not_loaded'));
    }
  }
}
