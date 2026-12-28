import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetResponse } from 'src/app/api/models/omega-api.models';
import { AssetService } from 'src/app/api/services/asset.service';
import { AppUrl } from 'src/app/app-url';
import { LoadingSettingsData } from 'src/runtime/loading-settings';
import { scoped } from '../../../i18n/i18n';
import { LoadingScene } from './loading-scene';

const tr = scoped('editor.project.loading_scene');

const SCENES = 'Scenes';
const PICTURES = 'Textures';

/** Puts the ready-made loading screen in a project's files. */
@Injectable({ providedIn: 'root' })
export class LoadingScreenService {
  private readonly assets = inject(AssetService);
  private readonly http = inject(HttpClient);

  /**
   * Adds the picture and the scene; what the project has with those names stays.
   * The project's settings are not changed.
   * @param projectId The project.
   * @returns The scene, as the settings keep it (`asset://<id>`).
   */
  async create(projectId: string): Promise<string> {
    const picture = await this.picture(projectId);
    const name = tr('label.scene_name'), file = `${name}.scene`;
    const scene = new File([JSON.stringify(LoadingScene.file(name, picture ? LoadingSettingsData.uri(picture.id) : ''))], file, { type: 'application/json' });
    return LoadingSettingsData.uri((await this.upload(projectId, scene, `${SCENES}/${file}`, 'scene')).id);
  }

  /** The picture, or null when it cannot be added: the loading screen does without it. */
  private async picture(projectId: string): Promise<AssetResponse | null> {
    try {
      const image = await firstValueFrom(this.http.get(AppUrl.to('assets/loading/bit.webp'), { responseType: 'blob' }));
      return await this.upload(projectId, new File([image], 'Loading.webp', { type: 'image/webp' }), `${PICTURES}/Loading.webp`, 'image');
    } catch (error) {
      console.warn("The loading screen's picture could not be added.", error);
      return null;
    }
  }

  private upload(projectId: string, file: File, path: string, type: string): Promise<AssetResponse> {
    return firstValueFrom(this.assets.uploadAsset(projectId, file, path, type, 'rename'));
  }
}
