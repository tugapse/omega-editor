import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/api/services/auth.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { scoped } from '../../i18n/i18n';
import { EditorStateService } from './editor-state.service';
import { SceneDirtyService } from '@editor/scene/history/scene-dirty.service';

const tr = scoped('editor.exit');

/** The ways out of the editor. Each asks first when the scene has changes that would be lost. */
@Injectable({ providedIn: 'root' })
export class EditorExitService {
  private readonly router = inject(Router);
  private readonly state = inject(EditorStateService);
  private readonly dirty = inject(SceneDirtyService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly auth = inject(AuthService);

  /** To the page of the open project, or the projects list when none is open. */
  async toProject(): Promise<void> {
    const project = this.state.activeProject();
    if (await this.mayLeave()) await this.router.navigate(project ? ['/home', project.id] : ['/home']);
  }

  async toProjects(): Promise<void> {
    if (await this.mayLeave()) await this.router.navigate(['/home']);
  }

  async logOut(): Promise<void> {
    if (!(await this.mayLeave())) return;
    await firstValueFrom(this.auth.logout(), { defaultValue: undefined });
    await this.router.navigate(['/login']);
  }

  private async mayLeave(): Promise<boolean> {
    if (!this.dirty.dirty()) return true;
    const leave = await this.explorer.ask(tr('title.unsaved'), tr('question.unsaved'), tr('button.leave'));
    // The dot in the tab's title would stay on the next page.
    if (leave) this.dirty.markClean();
    return leave;
  }
}
