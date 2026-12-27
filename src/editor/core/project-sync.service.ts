import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ProjectService } from 'src/app/api/services/project.service';
import { AssetService } from 'src/app/api/services/asset.service';
import { VisualScriptFilesService } from '@editor/visual-script/files/visual-script-files.service';
import { AssetCodeService } from 'src/code-editor/asset-code.service';
import { BrowserCompilerService } from 'src/code-editor/browser-compiler.service';
import { BUNDLE_PATH, ENTRY_SCRIPT, ScriptPaths } from 'src/code-editor/script-paths';
import { ToastService } from '@editor/shell/toast/toast.service';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.core.project_sync');

const POLL_INTERVAL_MS = 5_000;

export interface ProjectSyncHandlers {
  onExternalChange?: () => void;
  onScriptsRecompiled?: () => void;
}

/**
 * Lightweight conditional polling (ETag / 304) against GET /api/projects/{id}/revision.
 * Runs only while the browser tab is visible (plus on window focus) so external MCP edits
 * are detected promptly without persistent SSE connections, and automatically recompiles
 * Build/scripts.js in the browser when Scripts/*.ts are newer than the bundle.
 */
@Injectable({ providedIn: 'root' })
export class ProjectSyncService {
  private readonly projects = inject(ProjectService);
  private readonly assets = inject(AssetService);
  private readonly code = inject(AssetCodeService);
  private readonly visualScripts = inject(VisualScriptFilesService);
  private readonly compiler = inject(BrowserCompilerService);
  private readonly toast = inject(ToastService);

  private projectId: string | null = null;
  private handlers: ProjectSyncHandlers = {};
  private lastEtag: string | undefined;
  private lastRevision: string | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private busy = false;

  private readonly onFocus = (): void => {
    void this.poll();
  };

  private readonly onVisibility = (): void => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      void this.poll();
    }
  };

  start(projectId: string, handlers: ProjectSyncHandlers = {}): void {
    this.stop();
    this.projectId = projectId;
    this.handlers = handlers;
    this.lastEtag = undefined;
    this.lastRevision = null;

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', this.onFocus);
      document.addEventListener('visibilitychange', this.onVisibility);
      this.timer = setInterval(() => {
        if (document.visibilityState === 'visible') {
          void this.poll();
        }
      }, POLL_INTERVAL_MS);
    }

    void this.bootstrap(projectId);
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('focus', this.onFocus);
      document.removeEventListener('visibilitychange', this.onVisibility);
    }
    this.projectId = null;
    this.handlers = {};
    this.lastEtag = undefined;
    this.lastRevision = null;
  }

  /**
   * Checks whether any Scripts/*.ts is newer than Build/scripts.js and recompiles if needed.
   * Returns true if a fresh bundle was compiled and published.
   */
  async compileScriptsIfStale(projectId: string): Promise<boolean> {
    const index = await firstValueFrom(this.assets.listAssets(projectId));
    const scriptAssets = index.assets.filter((a) => ScriptPaths.isScript(a) || VisualScriptFilesService.isVisualScript(a));
    if (scriptAssets.length === 0) return false;

    const bundle = index.assets.find((a) => a.virtualPath === BUNDLE_PATH);
    const latestScript = scriptAssets.reduce(
      (max, a) => (a.updatedAt > max ? a.updatedAt : max),
      '',
    );
    const stale = !bundle || latestScript > bundle.updatedAt;
    if (!stale) return false;

    const [files, vscripts] = await Promise.all([
      this.code.readScripts(projectId),
      this.visualScripts.readCompiledScripts(projectId),
    ]);
    const entryExists = files.some((f) => f.path === ENTRY_SCRIPT);
    if (!entryExists && vscripts.length === 0) return false;

    const map = new Map(files.map((f) => [f.path, f.content]));
    for (const vs of vscripts) {
      if (vs.code !== null) map.set(vs.path, vs.code);
    }
    const result = await this.compiler.bundle(map, ENTRY_SCRIPT);
    if (result.code === null || result.errors.length > 0) {
      this.toast.show(tr('error.auto_compile_failed'), 6000);
      return false;
    }

    await this.code.publishBundle(projectId, result.code);
    await this.captureRevision(projectId);
    this.toast.show(tr('status.scripts_recompiled'));
    return true;
  }

  /**
   * Runs a write of the editor's own that happens by itself (an autosave), so it is not
   * announced as a change from outside. What others changed before it is still noticed.
   */
  async own<T>(write: () => Promise<T>): Promise<T> {
    await this.poll();
    // No poll in the middle of a long write: it would take the write for someone else's.
    this.busy = true;
    try {
      return await write();
    } finally {
      if (this.projectId) await this.captureRevision(this.projectId);
      this.busy = false;
    }
  }

  private async bootstrap(projectId: string): Promise<void> {
    await this.captureRevision(projectId);
    try {
      const compiled = await this.compileScriptsIfStale(projectId);
      if (compiled && this.projectId === projectId) {
        this.handlers.onScriptsRecompiled?.();
      }
    } catch {
      // Non-fatal on initial load
    }
  }

  private async captureRevision(projectId: string): Promise<void> {
    try {
      const resp = await firstValueFrom(this.projects.getRevision(projectId));
      this.lastEtag = resp.headers.get('ETag') ?? undefined;
      this.lastRevision = resp.body?.revision ?? null;
    } catch {
      // Ignore if backend does not support /revision yet
    }
  }

  private async poll(): Promise<void> {
    if (!this.projectId || this.busy) return;
    const projectId = this.projectId;
    this.busy = true;
    try {
      const resp = await firstValueFrom(this.projects.getRevision(projectId, this.lastEtag));
      if (this.projectId !== projectId) return;
      const rev = resp.body?.revision ?? null;
      this.lastEtag = resp.headers.get('ETag') ?? this.lastEtag;

      if (this.lastRevision !== null && rev !== null && rev !== this.lastRevision) {
        this.lastRevision = rev;
        const compiled = await this.compileScriptsIfStale(projectId);
        if (compiled) {
          this.handlers.onScriptsRecompiled?.();
        } else {
          this.toast.show(tr('status.project_updated'));
        }
        this.handlers.onExternalChange?.();
      } else if (rev !== null) {
        this.lastRevision = rev;
      }
    } catch (err) {
      // 304 Not Modified is normal when nothing changed
      if (!(err instanceof HttpErrorResponse && err.status === 304)) {
        // Silently ignore transient network errors during background polling
      }
    } finally {
      this.busy = false;
    }
  }
}
