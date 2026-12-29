import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetResponse } from 'src/app/api/models/omega-api.models';
import { BUNDLE_PATH, ENTRY_SCRIPT, ScriptPaths } from './script-paths';
import { ScriptRegistration } from './script-registration';
import { AppUrl } from 'src/app/app-url';
import { ScriptTemplates } from './script-templates';

/** A user script: a code asset under Scripts/ or in a package, with its path as ScriptPaths has it. */
export interface ScriptFile {
  path: string;
  assetId: string;
  content: string;
}

/**
 * User scripts on top of the project assets API. There is no separate code
 * service any more: scripts are text assets under Scripts/, and the compiled
 * bundle is the asset Build/scripts.js.
 * @description Provides methods to load, save, and manage user-defined script assets
 * within a project context, interacting with the underlying asset management API.
 */
@Injectable({
  providedIn: 'root',
})
export class AssetCodeService {
  private http = inject(HttpClient);
  private assets = inject(AssetService);

  /**
   * Every script of the project with its content. Creates Scripts/main.ts when it is missing.
   * @param projectId The ID of the project for which scripts are being loaded.
   * @returns A Promise that resolves to an array of ScriptFile objects containing all project scripts and their content.
   */
  async loadWorkspace(projectId: string): Promise<ScriptFile[]> {
    const files = await this.readScripts(projectId);
    if (!files.some((f) => f.path === ENTRY_SCRIPT)) {
      files.push(await this.createScript(projectId, ENTRY_SCRIPT, ScriptTemplates.create('game', 'Game')));
    }
    return files;
  }

  /**
   * Every script of the project with its content, as saved; creates nothing.
   * @param projectId The ID of the project.
   * @returns A Promise that resolves to the scripts (empty when the project has none).
   */
  async readScripts(projectId: string): Promise<ScriptFile[]> {
    const index = await firstValueFrom(this.assets.listAssets(projectId));
    const scriptAssets = index.assets.filter(ScriptPaths.isScript);
    return Promise.all(
      scriptAssets.map(async (asset) => ({
        path: ScriptPaths.fromVirtual(asset.virtualPath),
        assetId: asset.id,
        content: await firstValueFrom(this.assets.getTextAssetContent(projectId, asset.id)),
      })),
    );
  }

  /**
   * Creates a new script asset in the project's scripts directory.
   * @param projectId The ID of the project where the script should be created.
   * @param path The relative path where the script should reside (e.g., 'main.ts').
   * @param content The initial content of the script.
   * @returns A Promise that resolves to the newly created ScriptFile object.
   */
  async createScript(projectId: string, path: string, content: string): Promise<ScriptFile> {
    const asset = await this.upload(projectId, ScriptPaths.toVirtual(path), content, 'text/plain');
    return { path, assetId: asset.id, content };
  }

  /**
   * Updates the content of an existing script file.
   * @param projectId The ID of the project containing the script.
   * @param file The ScriptFile object representing the script to be updated (must contain assetId).
   * @param content The new content string for the script.
   * @returns A Promise that resolves when the content has been successfully updated.
   */
  async saveScript(projectId: string, file: ScriptFile, content: string): Promise<void> {
    await firstValueFrom(this.assets.updateRawAssetContent(projectId, file.assetId, { text: content }));
    file.content = content;
  }

  /**
   * Deletes a script asset from the project.
   * @param projectId The ID of the project containing the script.
   * @param file The ScriptFile object representing the script to be deleted.
   * @returns A Promise that resolves when the asset has been successfully deleted.
   */
  async deleteScript(projectId: string, file: ScriptFile): Promise<void> {
    await firstValueFrom(this.assets.deleteAsset(projectId, file.assetId));
  }

  /**
   * The engine's single-file typings, shipped with the editor build so they match the engine that runs.
   * @returns A Promise that resolves to the text content of the engine typings file.
   */
  engineTypings(): Promise<string> {
    return firstValueFrom(this.http.get(AppUrl.to('assets/engine/omega-game-engine.d.ts'), { responseType: 'text' }));
  }

  /**
   * Saves the compiled bundle as Build/scripts.js (an upload to an existing path replaces it).
   * @param projectId The ID of the project where the bundle should be published.
   * @param code The compiled JavaScript code content.
   * @returns A Promise that resolves when the bundle has been successfully published.
   */
  async publishBundle(projectId: string, code: string): Promise<void> {
    await this.upload(projectId, BUNDLE_PATH, code, 'application/javascript');
  }

  /**
   * Id of the Build/scripts.js asset, or null when the project was never compiled.
   * @param projectId The ID of the project to check for the bundle asset.
   * @returns A Promise that resolves to the asset ID string or null.
   */
  async findBundleAssetId(projectId: string): Promise<string | null> {
    const index = await firstValueFrom(this.assets.listAssets(projectId));
    return index.assets.find((a) => a.virtualPath === BUNDLE_PATH)?.id ?? null;
  }

  /**
   * Whether the compiled scripts lack some script of Packages/.
   * @param projectId The project.
   * @param bundleId The asset of the compiled scripts.
   */
  async lacksPackages(projectId: string, bundleId: string): Promise<boolean> {
    const index = await firstValueFrom(this.assets.listAssets(projectId));
    const paths = index.assets.filter(ScriptPaths.isScript).map((a) => ScriptPaths.fromVirtual(a.virtualPath)).filter((path) => path.startsWith('/'));
    if (!paths.length) return false;
    return !ScriptRegistration.hasPackages(await firstValueFrom(this.assets.getTextAssetContent(projectId, bundleId)), paths);
  }

  /**
   * Internal helper to upload content to a specific virtual path within the project assets.
   * @param projectId The ID of the project.
   * @param virtualPath The full virtual path where the file should be placed.
   * @param content The string content to upload.
   * @param type The MIME type of the content.
   * @returns A Promise resolving to the AssetResponse object returned by the upload service.
   */
  private upload(projectId: string, virtualPath: string, content: string, type: string): Promise<AssetResponse> {
    const slash = virtualPath.lastIndexOf('/');
    const name = virtualPath.slice(slash + 1);
    const folder = virtualPath.slice(0, slash + 1);
    const file = new File([content], name, { type });
    return firstValueFrom(this.assets.uploadAsset(projectId, file, folder, 'code'));
  }
}