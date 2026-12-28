import { inject, Injectable } from '@angular/core';
import { EditorStateService } from '@editor/core/editor-state.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { CompiledVisualScript, VisualScriptFilesService } from '@editor/visual-script/files/visual-script-files.service';
import { AssetCodeService, ScriptFile } from './asset-code.service';
import { BrowserCompilerService, BundleProblem } from './browser-compiler.service';
import { ENTRY_SCRIPT, ScriptPaths } from './script-paths';

/** Compiles the project's scripts as they are saved, without the code editor, and has the editor load them. */
@Injectable({ providedIn: 'root' })
export class ScriptBuildService {
  private readonly code = inject(AssetCodeService);
  private readonly compiler = inject(BrowserCompilerService);
  private readonly editorState = inject(EditorStateService);
  private readonly editorSettings = inject(EditorSettingsService);
  private readonly visualScripts = inject(VisualScriptFilesService);

  /** The last build asked for: builds run one at a time, so an older one never replaces a newer one. */
  private last: Promise<unknown> = Promise.resolve();

  /**
   * Compiles and saves the project's scripts.
   * @param projectId The project.
   * @returns The first problem when they do not compile (what was compiled before stays), or null.
   */
  build(projectId: string): Promise<BundleProblem | null> {
    const build = this.last.then(() => this.run(projectId));
    this.last = build.catch(() => null);
    return build;
  }

  /**
   * Compiles the scripts of a project that has none compiled yet (one just made from a template), or
   * lacks those of a package.
   * Does not ask the editor to load them, as whoever calls this is about to.
   * @param projectId The project.
   * @returns Whether there were scripts and they compiled. Their first problem goes to the console.
   */
  async buildMissing(projectId: string): Promise<boolean> {
    const [scripts, vscripts] = await Promise.all([this.code.readScripts(projectId), this.visualScripts.readCompiledScripts(projectId)]);
    if (!scripts.length && !vscripts.length) return false;
    const problem = await this.compile(projectId, scripts, vscripts);
    if (problem) console.error(`The scripts do not compile: ${ScriptPaths.toVirtual(problem.path ?? '')}, line ${problem.line}: ${problem.text}`);
    return !problem;
  }

  private async run(projectId: string): Promise<BundleProblem | null> {
    const [scripts, vscripts] = await Promise.all([this.code.readScripts(projectId), this.visualScripts.readCompiledScripts(projectId)]);
    const problem = await this.compile(projectId, scripts, vscripts);
    if (!problem && this.editorState.activeProject()?.id === projectId) this.editorState.scriptBuilds.update((n) => n + 1);
    return problem;
  }

  private async compile(projectId: string, scripts: readonly ScriptFile[], vscripts: readonly CompiledVisualScript[]): Promise<BundleProblem | null> {
    const files = new Map(scripts.map((s) => [s.path, s.content] as [string, string]));
    for (const vs of vscripts) {
      if (vs.code === null) {
        return { path: vs.path, line: 1, column: 1, text: `Visual script "${vs.sourcePath}" has compilation problems.` };
      }
      if (files.has(vs.path)) {
        return { path: vs.path, line: 1, column: 1, text: `Visual script "${vs.sourcePath}" conflicts with existing script "${vs.path}".` };
      }
      files.set(vs.path, vs.code);
    }
    const debug = Boolean(this.editorSettings.settings.visualScripting?.emitDebugScripts);
    const { code, errors } = await this.compiler.bundle(files, ENTRY_SCRIPT, debug ? { sourcemap: 'inline' } : {});
    if (code === null || errors.length) return errors[0] ?? { path: null, line: 1, column: 1, text: '' };
    await this.code.publishBundle(projectId, code);
    if (debug) {
      await this.visualScripts.syncDebugScripts(projectId, vscripts, true);
    }
    return null;
  }
}
