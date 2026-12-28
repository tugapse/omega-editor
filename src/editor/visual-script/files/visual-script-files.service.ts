import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { SCRIPTS_DIR, ScriptPaths } from 'src/code-editor/script-paths';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { compileVisualScript } from '../compiler/vs-compiler';
import { defaultVisualScript } from '../document/default-visual-script';
import { VisualScriptDocumentFile } from '../document/visual-script-document-file';
import { VisualScriptGraph } from '../model/vs-types';

/** Folder under Build/ where debug TypeScript files are written only when the debug flag is enabled. */
export const VSCRIPT_DEBUG_DIR = 'Build/vscript-debug/';

/** A `.vscript` file of the project. */
export interface VisualScriptFile {
  id: string;
  /** Virtual path, e.g. "Scripts/Spinner.vscript". */
  path: string;
}

/** A compiled visual script ready to be bundled into Build/scripts.js. */
export interface CompiledVisualScript {
  /** Virtual path relative to Scripts/, ending in `.ts` (e.g. `Spinner.ts`). */
  path: string;
  /** Original `.vscript` virtual path (e.g. `Scripts/Spinner.vscript`). */
  sourcePath: string;
  /** Emitted TypeScript source, or null if the graph has compiler problems. */
  code: string | null;
}

/**
 * Reads, writes, compiles and optionally emits debug `.ts` files for `.vscript`
 * project assets.
 */
@Injectable({ providedIn: 'root' })
export class VisualScriptFilesService {
  private readonly api = inject(AssetService, { optional: true });

  /** Whether an asset is a `.vscript` file under `Scripts/` (or anywhere in the project). */
  static isVisualScript(asset: { virtualPath: string }): boolean {
    return /\.vscript$/i.test(asset.virtualPath);
  }

  /** Derives the default PascalCase class name from a `.vscript` virtual path. */
  static defaultClassName(virtualPath: string): string {
    const tsPath = virtualPath.replace(/\.vscript$/i, '.ts');
    return ScriptPaths.className(ScriptPaths.fromVirtual(tsPath));
  }

  /** Virtual `.ts` path relative to Scripts/ for bundling (never collides with manual `.ts` files). */
  static virtualScriptPath(virtualPath: string): string {
    const rel = ScriptPaths.fromVirtual(virtualPath);
    return rel.replace(/\.vscript$/i, '.vscript.ts');
  }

  async load(projectId: string, file: VisualScriptFile): Promise<VisualScriptGraph> {
    if (!this.api) throw new Error('AssetService is not available.');
    return VisualScriptDocumentFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, file.id)));
  }

  async create(projectId: string, folder: string, name: string): Promise<VisualScriptFile> {
    if (!this.api) throw new Error('AssetService is not available.');
    const where = folder || AssetKinds.ofType('vscript').folder || '';
    const cleanName = name.replace(/\.vscript$/i, '');
    const className = ScriptPaths.className(`${cleanName}.ts`);
    const file = new File([VisualScriptDocumentFile.write(defaultVisualScript(className))], `${cleanName}.vscript`, { type: 'application/json' });
    const created = await firstValueFrom(this.api.uploadAsset(projectId, file, where ? `${where}/` : '', 'text', 'rename'));
    return { id: created.id, path: created.virtualPath };
  }

  async save(projectId: string, file: VisualScriptFile, graph: VisualScriptGraph): Promise<void> {
    if (!this.api) throw new Error('AssetService is not available.');
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text: VisualScriptDocumentFile.write(graph) }));
  }

  /** Creates a standalone editable `.ts` script next to the `.vscript` file. */
  async convertToScript(projectId: string, file: VisualScriptFile, code: string): Promise<{ id: string; path: string }> {
    if (!this.api) throw new Error('AssetService is not available.');
    const folder = AssetPaths.parent(file.path);
    const tsName = (file.path.split('/').pop() ?? 'VisualScript.vscript').replace(/\.vscript$/i, '.ts');
    const created = await firstValueFrom(
      this.api.uploadAsset(projectId, new File([code], tsName, { type: 'text/plain' }), folder ? `${folder}/` : '', 'code', 'rename'),
    );
    return { id: created.id, path: created.virtualPath };
  }

  /**
   * Reads every `.vscript` asset in the project and compiles it in memory to
   * TypeScript for `ScriptBuildService` and `GameBuildService`.
   */
  async readCompiledScripts(projectId: string): Promise<CompiledVisualScript[]> {
    if (!this.api) return [];
    const api = this.api;
    const index = await firstValueFrom(api.listAssets(projectId));
    const vscripts = index.assets.filter((a) => /\.vscript$/i.test(a.virtualPath));
    if (!vscripts.length) return [];
    return Promise.all(
      vscripts.map(async (asset) => {
        const text = await firstValueFrom(api.getTextAssetContent(projectId, asset.id));
        const graph = VisualScriptDocumentFile.read(text);
        const compiled = compileVisualScript(graph, VisualScriptFilesService.defaultClassName(asset.virtualPath));
        return {
          path: VisualScriptFilesService.virtualScriptPath(asset.virtualPath),
          sourcePath: asset.virtualPath,
          code: compiled.code,
        };
      }),
    );
  }

  /**
   * Writes debug `.ts` files under `Build/vscript-debug/` when enabled, or
   * removes stale files in that folder.
   */
  async syncDebugScripts(projectId: string, scripts: readonly CompiledVisualScript[], enabled: boolean): Promise<void> {
    if (!this.api) return;
    const api = this.api;
    const index = await firstValueFrom(api.listAssets(projectId));
    const existing = index.assets.filter((a) => a.virtualPath.startsWith(VSCRIPT_DEBUG_DIR));
    if (!enabled) {
      if (!existing.length) return;
      await Promise.all(existing.map((a) => firstValueFrom(api.deleteAsset(projectId, a.id, true))));
      return;
    }

    const wanted = new Set<string>();
    for (const s of scripts) {
      if (!s.code) continue;
      const targetPath = VSCRIPT_DEBUG_DIR + s.path.replace(/^\//, '');
      wanted.add(targetPath);
      const header = `// Generated from ${s.sourcePath} (debug output) — do not edit.\n`;
      const folder = AssetPaths.parent(targetPath);
      const name = targetPath.split('/').pop()!;
      const file = new File([header + s.code], name, { type: 'text/plain' });
      await firstValueFrom(api.uploadAsset(projectId, file, folder ? `${folder}/` : '', 'text', 'replace'));
    }

    const stale = existing.filter((a) => !wanted.has(a.virtualPath));
    if (stale.length) {
      await Promise.all(stale.map((a) => firstValueFrom(api.deleteAsset(projectId, a.id, true))));
    }
  }

  /** Deletes all temporary files in `Build/vscript-debug/`. */
  async cleanDebugScripts(projectId: string): Promise<void> {
    await this.syncDebugScripts(projectId, [], false);
  }

  /** Ensures a virtual path starts with `Scripts/` for display in error messages. */
  static displayPath(relPath: string): string {
    return relPath.startsWith(SCRIPTS_DIR) ? relPath : ScriptPaths.toVirtual(relPath);
  }
}
