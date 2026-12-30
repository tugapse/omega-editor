import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { VisualScriptFilesService } from '@editor/visual-script/files/visual-script-files.service';
import { AssetCodeService } from 'src/code-editor/asset-code.service';
import { BrowserCompilerService } from 'src/code-editor/browser-compiler.service';
import { ENTRY_SCRIPT, ScriptPaths } from 'src/code-editor/script-paths';
import { PackageScripts } from 'src/editor/assets/packages/package-scripts';
import { UsedScripts } from './used-scripts';
import { QualityDocument } from '@editor/quality/quality-document';
import { ProjectSettingsDocument } from '@editor/project/project-settings-document';
import { LoadingSettingsData } from 'src/runtime/loading-settings';
import { ProjectSettings } from 'src/runtime/project-settings';
import { QualityProfileSet } from 'omega-game-engine';
import { scoped } from '../i18n/i18n';
import { AssetClosure } from './asset-closure';
import {
  BUILD_SETTINGS_DIR,
  BUILD_SETTINGS_FILE,
  BuildSettings,
  DEFAULT_BUILD_SETTINGS,
  BuildSettingsFile,
} from './build-settings-file';
import { BuildAsset, GameAssets } from './game-assets';
import { PROJECT_SOUND_PATH } from './project-sound-file';
import { SoundSettings, SoundSettingsReader } from '../runtime/sound-settings-reader';
import { GAME_DIR, SCRIPTS_FILE } from './game-format';
import { EditorOnlyCode } from './editor-only-code';
import { GameZip, GamePackager } from './game-packager';
import { AppUrl } from 'src/app/app-url';

const tr = scoped('game_build');

/** Files downloaded at the same time. */
const DOWNLOADS = 6;

/** What to build. */
export interface GameBuildOptions {
  projectId: string;
  name: string;
  gameVersion: string;
  background: string;
  /** Asset ids of the scenes in the game. */
  scenes: string[];
  startScene: string;
  /** Asset ids always in the game. */
  include: string[];
}

/** How far a build is: what it is doing, and how much of it (0 to 1; null: unknown). */
export interface BuildProgress {
  text: string;
  done: number | null;
}

export interface GameBuildResult {
  zip: Blob;
  files: number;
  warnings: string[];
  /** Paths of the project's files that are not in the game. */
  unused: string[];
}

/** The build was cancelled by the user. */
export class BuildCancelled extends Error {}

/** The project cannot be built as it is. The message is for the user. */
export class BuildError extends Error {}

/**
 * Makes a playable game out of a project: its scripts compiled anew, the files
 * its scenes use, and the player, in a zip for any web server.
 * It all happens in the browser; what is built is the project as it is saved.
 */
@Injectable({ providedIn: 'root' })
export class GameBuildService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(AssetService);
  private readonly code = inject(AssetCodeService);
  private readonly visualScripts = inject(VisualScriptFilesService);
  private readonly compiler = inject(BrowserCompilerService);

  /** The project's files. */
  async listFiles(projectId: string): Promise<BuildAsset[]> {
    return (await firstValueFrom(this.api.listAssets(projectId))).assets;
  }

  /** The choices of the project's last build, or the defaults. */
  async loadSettings(projectId: string, files: readonly BuildAsset[]): Promise<BuildSettings> {
    const file = files.find((f) => GameAssets.path(f) === BUILD_SETTINGS_DIR + BUILD_SETTINGS_FILE);
    if (!file) return DEFAULT_BUILD_SETTINGS;
    return BuildSettingsFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, file.id)));
  }

  /** The asset id of the project's loading screen, or null. A settings file that cannot be read is told when building. */
  async loadingScene(projectId: string, files: readonly BuildAsset[]): Promise<string | null> {
    const project = await this.readProjectSettings(projectId, files).catch(() => null);
    return LoadingSettingsData.id(project?.loading.scene);
  }

  /** Keeps the choices for the next build. */
  async saveSettings(projectId: string, settings: BuildSettings): Promise<void> {
    const file = new File([BuildSettingsFile.write(settings)], BUILD_SETTINGS_FILE, { type: 'application/json' });
    await firstValueFrom(this.api.uploadAsset(projectId, file, BUILD_SETTINGS_DIR, 'text'));
  }

  /**
   * Builds the game.
   * @param options What to build.
   * @param signal Cancels it.
   * @param progress Told what is going on.
   * @throws {BuildCancelled} When cancelled.
   * @throws {BuildError} With a message for the user when it cannot be built.
   */
  async build(options: GameBuildOptions, signal: AbortSignal, progress: (p: BuildProgress) => void): Promise<GameBuildResult> {
    const { projectId } = options;
    if (!options.scenes.length) throw new BuildError(tr('error.no_scenes'));

    progress({ text: tr('status.compiling_scripts'), done: null });
    const allScripts = await this.readScripts(projectId);
    GameBuildService.check(signal);

    const files = await this.listFiles(projectId);
    const project = await this.readProjectSettings(projectId, files);
    const scenes = GameBuildService.withLoadingScreen(options.scenes, project, files);
    const { scripts, closure } = await this.collect(
      [...scenes, ...options.include],
      allScripts,
      files,
      async (asset) => {
        GameBuildService.check(signal);
        progress({ text: tr('status.reading_file', { path: asset.virtualPath }), done: null });
        return firstValueFrom(this.api.getTextAssetContent(projectId, asset.id));
      },
    );
    const inGame = new Set(closure.assets.map((a) => a.id));
    const lost = files.find((f) => options.scenes.includes(f.id) && !inGame.has(f.id));
    if (lost) throw new BuildError(tr('error.scene_file_missing', { path: GameAssets.path(lost) }));

    const sound = await this.readSound(projectId, files);
    const quality = await this.readQuality(projectId, files);
    GameBuildService.check(signal);

    const zip = new GameZip();
    try {
      const manifest = GamePackager.manifest(
        {
          name: options.name,
          gameVersion: options.gameVersion,
          build: Date.now().toString(36),
          background: options.background,
          sound,
          ...(quality ? { quality } : {}),
          ...(project ? { project } : {}),
          startScene: options.startScene,
          scenes: GameAssets.scenes(closure.assets.filter((a) => scenes.includes(a.id))),
          scripts: scripts === null ? null : SCRIPTS_FILE,
        },
        closure.assets,
      );
      await this.addPlayer(zip, (template) => GamePackager.page(template, manifest));
      if (scripts !== null) zip.add(GAME_DIR + SCRIPTS_FILE, scripts);
      await this.addAssets(zip, projectId, closure, signal, progress);
      progress({ text: tr('status.packing'), done: null });
      const blob = await zip.finish(manifest);
      GameBuildService.check(signal);
      return {
        zip: blob,
        files: zip.size,
        warnings: this.warnings(options, closure, scripts),
        unused: files.filter((f) => !inGame.has(f.id) && !GameAssets.isScene(f) && !GameAssets.isEditorOnly(f)).map(GameAssets.path),
      };
    } catch (error) {
      zip.abort();
      throw error;
    }
  }

  /**
   * The files of a game and its scripts. Each needs the other: the scenes say which scripts of the
   * packages are used, and scripts name files, that may have behaviours of more of them.
   */
  private async collect(
    roots: readonly string[],
    all: ReadonlyMap<string, string>,
    files: readonly BuildAsset[],
    read: (asset: BuildAsset) => Promise<string>,
  ): Promise<{ scripts: string | null; closure: AssetClosure }> {
    const texts = new Map<string, Promise<string>>();
    const readOnce = (asset: BuildAsset) => {
      if (!texts.has(asset.id)) texts.set(asset.id, read(asset));
      return texts.get(asset.id)!;
    };
    let used = UsedScripts.of(all, new Set());
    for (;;) {
      const scripts = used.size ? await this.compile(used) : null;
      const closure = await AssetClosure.collect(roots, scripts, files, readOnce);
      const names = new Set([...closure.texts.values()].flatMap((text) => [...PackageScripts.classNames(text)]));
      const next = UsedScripts.of(all, names);
      if (next.size === used.size) return { scripts, closure };
      used = next;
    }
  }

  /** Every script of the project, the visual ones as code, without what only the editor runs. */
  private async readScripts(projectId: string): Promise<Map<string, string>> {
    const [scripts, vscripts] = await Promise.all([this.code.readScripts(projectId), this.visualScripts.readCompiledScripts(projectId)]);
    const files = new Map(scripts.map((s) => [s.path, s.content] as [string, string]));
    for (const vs of vscripts) {
      if (vs.code === null) {
        throw new BuildError(tr('error.scripts_do_not_compile', { path: vs.sourcePath, line: 1, text: 'Visual script has compilation problems.' }));
      }
      if (files.has(vs.path)) {
        throw new BuildError(tr('error.scripts_do_not_compile', { path: vs.sourcePath, line: 1, text: `Conflicts with ${vs.path}.` }));
      }
      files.set(vs.path, vs.code);
    }
    for (const [path, code] of files) files.set(path, EditorOnlyCode.strip(code));
    return files;
  }

  /** Scripts compiled for a game. */
  private async compile(files: Map<string, string>): Promise<string> {
    const { code, errors } = await this.compiler.bundle(files, ENTRY_SCRIPT, { production: true });
    if (code !== null && !errors.length) return code;
    const first = errors[0];
    throw new BuildError(
      tr('error.scripts_do_not_compile', { path: ScriptPaths.toVirtual(first?.path ?? ENTRY_SCRIPT), line: first?.line ?? 1, text: first?.text ?? '' }),
    );
  }

  /** The project's volumes and limits; the defaults when it never set them. */
  private async readSound(projectId: string, files: readonly BuildAsset[]): Promise<SoundSettings> {
    const file = files.find((f) => GameAssets.path(f) === PROJECT_SOUND_PATH);
    if (!file) return SoundSettingsReader.read(null);
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, file.id));
    try {
      return SoundSettingsReader.read(JSON.parse(text));
    } catch {
      return SoundSettingsReader.read(null);
    }
  }

  /** The project's settings (2D or 3D, sorting layers), or null when it has none (a 3D game). */
  private async readProjectSettings(projectId: string, files: readonly BuildAsset[]): Promise<ProjectSettings | null> {
    const file = ProjectSettingsDocument.find(files);
    if (!file) return null;
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, file.id));
    try {
      return ProjectSettingsDocument.read(text);
    } catch (error) {
      console.error(error);
      throw new BuildError(tr('error.project_file_unreadable', { path: GameAssets.path(file) }));
    }
  }

  /** The project's quality profiles, or null when it has none. */
  private async readQuality(projectId: string, files: readonly BuildAsset[]): Promise<QualityProfileSet | null> {
    const file = QualityDocument.find(files);
    if (!file) return null;
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, file.id));
    try {
      return QualityDocument.read(text);
    } catch (error) {
      console.error(error);
      throw new BuildError(tr('error.quality_file_unreadable', { path: GameAssets.path(file) }));
    }
  }

  /** The page and the player's files (built by scripts/player.mjs). */
  private async addPlayer(zip: GameZip, page: (template: string) => string): Promise<void> {
    const base = 'assets/player/';
    const list = await firstValueFrom(this.http.get<{ page: string; files: string[] }>(AppUrl.to(`${base}files.json`)));
    const [template, ...contents] = await Promise.all([
      firstValueFrom(this.http.get(AppUrl.to(base + list.page), { responseType: 'text' })),
      ...list.files.map((f) => firstValueFrom(this.http.get(AppUrl.to(base + f), { responseType: 'arraybuffer' }))),
    ]);
    zip.add('index.html', page(template));
    contents.forEach((content, i) => zip.add(list.files[i], new Uint8Array(content)));
  }

  /** Downloads the files and adds them as they arrive. */
  private async addAssets(
    zip: GameZip,
    projectId: string,
    closure: AssetClosure,
    signal: AbortSignal,
    progress: (p: BuildProgress) => void,
  ): Promise<void> {
    const queue = [...closure.assets];
    const total = queue.length;
    let done = 0;
    const work = async () => {
      for (let asset = queue.shift(); asset; asset = queue.shift()) {
        GameBuildService.check(signal);
        const name = GAME_DIR + GamePackager.assetFile(asset);
        if (!zip.has(name)) {
          const text = closure.texts.get(asset.id);
          zip.add(name, text ?? (await this.download(projectId, asset)));
        }
        progress({ text: tr('status.downloading_files', { done: ++done, total }), done: done / total });
      }
    };
    await Promise.all(Array.from({ length: DOWNLOADS }, work));
  }

  private async download(projectId: string, asset: BuildAsset): Promise<Uint8Array> {
    try {
      const blob = await firstValueFrom(this.api.getRawAssetContent(projectId, asset.id));
      return new Uint8Array(await blob.arrayBuffer());
    } catch (error) {
      console.error(error);
      throw new BuildError(tr('error.file_download_failed', { path: GameAssets.path(asset) }));
    }
  }

  private warnings(options: GameBuildOptions, { assets, texts, missing }: AssetClosure, scripts: string | null): string[] {
    const noCamera = assets
      .filter((a) => options.scenes.includes(a.id) && !AssetClosure.hasCamera(texts.get(a.id) ?? '{}'))
      .map((a) => tr('warn.scene_without_camera', { path: GameAssets.path(a) }));
    const gone = missing.map(({ id, usedBy }) =>
      usedBy ? tr('warn.missing_reference', { path: usedBy.replace(/^\/+/, ''), id }) : tr('warn.missing_included_file', { id }),
    );
    const gizmos = scripts && EditorOnlyCode.isIn(scripts) ? [tr('warn.gizmos_in_game')] : [];
    return [...noCamera, ...gone, ...gizmos];
  }

  /** The scenes of the game and its loading screen, which it takes also when it was not chosen. */
  private static withLoadingScreen(scenes: readonly string[], project: ProjectSettings | null, files: readonly BuildAsset[]): string[] {
    const id = LoadingSettingsData.id(project?.loading.scene);
    const screen = files.find((f) => f.id.toLowerCase() === id && GameAssets.isScene(f));
    return screen && !scenes.includes(screen.id) ? [...scenes, screen.id] : [...scenes];
  }

  private static check(signal: AbortSignal): void {
    if (signal.aborted) throw new BuildCancelled();
  }
}

