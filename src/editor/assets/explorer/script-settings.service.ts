import { inject, Injectable } from '@angular/core';
import { ObjectInstanciator } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { ScriptRegistryService } from '@editor/core/script-registry.service';
import { AssetService } from 'src/app/api/services/asset.service';
import { ScriptMetadata } from 'src/code-editor/script-metadata-literal';
import { ScriptMetadataSource, ScriptMetadataState } from 'src/code-editor/script-metadata-source';
import { ENTRY_SCRIPT, SCRIPTS_DIR, ScriptPaths } from 'src/code-editor/script-paths';
import { AssetEntry, FileEntry } from './asset-paths';

/** A script and what its code says about its class. */
export interface ScriptSettings {
  file: FileEntry;
  state: ScriptMetadataState;
}

/** Reads and saves the metadata of a script, which lives in its code. */
@Injectable({ providedIn: 'root' })
export class ScriptSettingsService {
  private readonly api = inject(AssetService);
  private readonly registry = inject(ScriptRegistryService);

  /**
   * Whether an asset is a script with settings (main.ts is the game itself).
   * @param entry The asset.
   */
  static applies(entry: AssetEntry): entry is FileEntry {
    return entry.kind === 'file' && entry.type === 'code' && ScriptPaths.hasScripts(entry.path) && entry.path !== SCRIPTS_DIR + ENTRY_SCRIPT;
  }

  /**
   * Reads a script's settings from its saved code.
   * @param projectId The project.
   * @param file The script.
   */
  async load(projectId: string, file: FileEntry): Promise<ScriptSettings> {
    return { file, state: ScriptMetadataSource.read(await this.read(projectId, file)) };
  }

  /**
   * Writes the metadata into the script's code as it is saved now.
   * @param projectId The project.
   * @param file The script.
   * @param metadata The new metadata.
   * @returns False when the code can only be changed by hand.
   */
  async save(projectId: string, file: FileEntry, metadata: ScriptMetadata): Promise<boolean> {
    const text = ScriptMetadataSource.write(await this.read(projectId, file), metadata, !file.name.endsWith('.js'));
    if (text === null) return false;
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text }));
    return true;
  }

  /**
   * Whether another class already has a name.
   * @param name The name wanted.
   * @param own The name the script has now.
   */
  isTaken(name: string, own: string): boolean {
    return name !== own && !!ObjectInstanciator.getDependency(name) && !this.registry.isGone(name);
  }

  private read(projectId: string, file: FileEntry): Promise<string> {
    return firstValueFrom(this.api.getTextAssetContent(projectId, file.id));
  }
}
