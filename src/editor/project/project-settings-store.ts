import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { ProjectSettings, ProjectSettingsData } from 'src/runtime/project-settings';
import { ProjectSettingsDocument } from './project-settings-document';

/** Reads and writes a project's settings file through the API, by project id (no editor state). */
@Injectable({ providedIn: 'root' })
export class ProjectSettingsStore {
  private readonly assets = inject(AssetService);

  /** The project's settings and its file's path; a project without the file is 3D. */
  async read(projectId: string): Promise<{ settings: ProjectSettings; path: string | null }> {
    const { assets } = await firstValueFrom(this.assets.listAssets(projectId));
    const file = ProjectSettingsDocument.find(assets);
    if (!file) return { settings: ProjectSettingsData.defaults(), path: null };
    const text = await firstValueFrom(this.assets.getTextAssetContent(projectId, file.id));
    return { settings: ProjectSettingsDocument.read(text), path: file.virtualPath.replace(/^\/+/, '') };
  }

  /** Saves the settings to `path` (default Settings/Project.project), replacing the file there. */
  async write(projectId: string, settings: ProjectSettings, path: string = ProjectSettingsDocument.PATH): Promise<void> {
    const cut = path.lastIndexOf('/') + 1;
    const file = new File([ProjectSettingsDocument.write(settings)], path.slice(cut), { type: 'application/json' });
    await firstValueFrom(this.assets.uploadAsset(projectId, file, path.slice(0, cut), 'project'));
  }
}
