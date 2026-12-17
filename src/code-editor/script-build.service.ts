import { inject, Injectable } from '@angular/core';
import { EditorStateService } from '@editor/core/editor-state.service';
import { AssetCodeService } from './asset-code.service';
import { BrowserCompilerService, BundleProblem } from './browser-compiler.service';
import { ENTRY_SCRIPT } from './script-paths';

/** Compiles the project's scripts as they are saved, without the code editor, and has the editor load them. */
@Injectable({ providedIn: 'root' })
export class ScriptBuildService {
  private readonly code = inject(AssetCodeService);
  private readonly compiler = inject(BrowserCompilerService);
  private readonly editorState = inject(EditorStateService);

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

  private async run(projectId: string): Promise<BundleProblem | null> {
    const scripts = await this.code.readScripts(projectId);
    const files = new Map(scripts.map((s) => [s.path, s.content] as [string, string]));
    const { code, errors } = await this.compiler.bundle(files, ENTRY_SCRIPT);
    if (code === null || errors.length) return errors[0] ?? { path: null, line: 1, column: 1, text: '' };
    await this.code.publishBundle(projectId, code);
    if (this.editorState.activeProject()?.id === projectId) this.editorState.scriptBuilds.update((n) => n + 1);
    return null;
  }
}
