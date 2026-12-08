import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetResponse } from 'src/app/api/models/omega-api.models';
import {
  BUNDLE_PATH,
  ENTRY_SCRIPT,
  SCRIPTS_DIR,
  isScriptAsset,
  toScriptPath,
} from './script-workspace';
import { scriptTemplate } from './script-templates';
import { appUrl } from 'src/app/app-url';

/** A user script: a code asset under Scripts/, with its path relative to that folder. */
export interface ScriptFile {
  path: string;
  assetId: string;
  content: string;
}

/**
 * User scripts on top of the project assets API. There is no separate code
 * service any more: scripts are text assets under Scripts/, and the compiled
 * bundle is the asset Build/scripts.js.
 */
@Injectable({
  providedIn: 'root',
})
export class AssetCodeService {
  private http = inject(HttpClient);
  private assets = inject(AssetService);

  /** Every script of the project with its content. Creates Scripts/main.ts when it is missing. */
  async loadWorkspace(projectId: string): Promise<ScriptFile[]> {
    const index = await firstValueFrom(this.assets.listAssets(projectId));
    const scriptAssets = index.assets.filter(isScriptAsset);
    const files = await Promise.all(
      scriptAssets.map(async (asset) => ({
        path: toScriptPath(asset.virtualPath),
        assetId: asset.id,
        content: await firstValueFrom(this.assets.getTextAssetContent(projectId, asset.id)),
      })),
    );
    if (!files.some((f) => f.path === ENTRY_SCRIPT)) {
      files.push(await this.createScript(projectId, ENTRY_SCRIPT, scriptTemplate('game', 'Game')));
    }
    return files;
  }

  async createScript(projectId: string, path: string, content: string): Promise<ScriptFile> {
    const asset = await this.upload(projectId, SCRIPTS_DIR + path, content, 'text/plain');
    return { path, assetId: asset.id, content };
  }

  async saveScript(projectId: string, file: ScriptFile, content: string): Promise<void> {
    await firstValueFrom(this.assets.updateRawAssetContent(projectId, file.assetId, { text: content }));
    file.content = content;
  }

  async deleteScript(projectId: string, file: ScriptFile): Promise<void> {
    await firstValueFrom(this.assets.deleteAsset(projectId, file.assetId));
  }

  /** The engine's single-file typings, shipped with the editor build so they match the engine that runs. */
  engineTypings(): Promise<string> {
    return firstValueFrom(this.http.get(appUrl('assets/engine/omega-game-engine.d.ts'), { responseType: 'text' }));
  }

  /** Saves the compiled bundle as Build/scripts.js (an upload to an existing path replaces it). */
  async publishBundle(projectId: string, code: string): Promise<void> {
    await this.upload(projectId, BUNDLE_PATH, code, 'application/javascript');
  }

  /** Id of the Build/scripts.js asset, or null when the project was never compiled. */
  async findBundleAssetId(projectId: string): Promise<string | null> {
    const index = await firstValueFrom(this.assets.listAssets(projectId));
    return index.assets.find((a) => a.virtualPath === BUNDLE_PATH)?.id ?? null;
  }

  private upload(projectId: string, virtualPath: string, content: string, type: string): Promise<AssetResponse> {
    const slash = virtualPath.lastIndexOf('/');
    const name = virtualPath.slice(slash + 1);
    const folder = virtualPath.slice(0, slash + 1);
    const file = new File([content], name, { type });
    return firstValueFrom(this.assets.uploadAsset(projectId, file, folder, 'code'));
  }
}
