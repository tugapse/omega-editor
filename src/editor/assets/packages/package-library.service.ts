import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ProjectSyncService } from '@editor/core/project-sync.service';
import { PackageInstallResponse, PackageInstallResult, PackageResponse } from 'src/app/api/models/package.models';
import { AssetService } from 'src/app/api/services/asset.service';
import { PackageService } from 'src/app/api/services/package.service';
import { ScriptPaths } from 'src/code-editor/script-paths';
import { AssetEntry, AssetPaths, FileEntry } from '../explorer/asset-paths';
import { AssetsExplorerService } from '../explorer/assets-explorer.service';
import { PackageContents, PackageContentsFinder } from './package-contents';
import { PackagePicture } from './package-picture';

/** Where the API puts a package's files in a project. */
export const PACKAGES_DIR = 'Packages';
export const SCRIPT_PACKAGES_DIR = 'Scripts/Packages';

/** How a package of the library is in the open project. */
export type PackageState = 'absent' | 'current' | 'outdated';

/** The user's library of packages, and the ones the open project has. */
@Injectable({ providedIn: 'root' })
export class PackageLibraryService {
  private readonly api = inject(PackageService);
  private readonly assets = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly sync = inject(ProjectSyncService);

  readonly packages = signal<readonly PackageResponse[]>([]);
  readonly loading = signal(false);
  readonly failed = signal(false);
  /** Package id → blob URL of its picture. */
  readonly pictures = signal<ReadonlyMap<string, string>>(new Map());
  private readonly installs = signal<ReadonlyMap<string, PackageInstallResponse>>(new Map());
  private readonly pictureOf = new Map<string, string>();

  readonly projectId = this.explorer.projectId;
  readonly outdated = computed(() => this.packages().filter((p) => this.state(p) === 'outdated').length);

  constructor() {
    effect(() => {
      this.projectId();
      untracked(() => this.installs.set(new Map()));
    });
  }

  /** Reads the library and what the project has of it. */
  async refresh(): Promise<void> {
    const project = this.projectId();
    this.loading.set(true);
    try {
      const [packages, installs] = await Promise.all([
        firstValueFrom(this.api.list()),
        project ? firstValueFrom(this.api.installed(project)) : [],
      ]);
      if (project !== this.projectId()) return;
      this.packages.set(packages);
      this.installs.set(new Map(installs.map((i) => [i.packageId, i])));
      this.failed.set(false);
      void this.loadPictures(packages);
    } catch (err) {
      console.error(err);
      this.failed.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  state(item: PackageResponse): PackageState {
    const install = this.installs().get(item.id);
    if (!install) return 'absent';
    return install.version < item.version ? 'outdated' : 'current';
  }

  /** The library's package of a name, whatever its case. */
  named(name: string): PackageResponse | undefined {
    const wanted = name.trim().toLowerCase();
    return this.packages().find((p) => p.name.toLowerCase() === wanted);
  }

  /** The package some chosen folder is the project's copy of. */
  installedAt(chosen: readonly AssetEntry[]): PackageResponse | undefined {
    const folders = chosen.filter((c) => c.kind === 'folder').map((c) => c.path);
    return this.packages().find((p) => PackageLibraryService.foldersOf(this.installs().get(p.id)).some((f) => folders.includes(f)));
  }

  /**
   * The files of a package made from these entries, and what they need. For
   * the project's copy of a package, both its folders count.
   */
  contents(chosen: readonly AssetEntry[]): Promise<PackageContents> {
    const project = this.projectId()!;
    const installed = this.installedAt(chosen);
    const both = installed ? PackageLibraryService.foldersOf(this.installs().get(installed.id)) : [];
    const entries = [...chosen, ...both.map((path): AssetEntry => ({ kind: 'folder', path, name: AssetPaths.baseName(path) }))];
    return new PackageContentsFinder(this.explorer.files(), (file) => firstValueFrom(this.assets.getTextAssetContent(project, file.id))).find(entries);
  }

  /** Saves files of the project as a new package, or as the next version of the one with that name. */
  async save(name: string, description: string, files: readonly FileEntry[]): Promise<PackageResponse> {
    const projectId = this.projectId()!;
    const existing = this.named(name);
    const contents = { projectId, assetIds: files.map((f) => f.id), description };
    const saved = await firstValueFrom(existing ? this.api.publish(existing.id, contents) : this.api.create({ ...contents, name: name.trim() }));
    // The package is saved: without a picture it shows an icon.
    await this.takePicture(projectId, saved.id, files).catch((err) => console.warn('The package has no picture.', err));
    await this.refresh();
    return saved;
  }

  /** Puts a package in the project, or updates it, and shows its folder. */
  async install(item: PackageResponse): Promise<PackageInstallResult> {
    const project = this.projectId()!;
    return this.sync.own(async () => {
      const done = await firstValueFrom(this.api.install(project, item.id));
      await Promise.all([this.explorer.refresh(), this.refresh()]);
      this.show(item);
      const folders = PackageLibraryService.foldersOf(this.installs().get(item.id));
      const scripts = this.explorer.files().some((f) => ScriptPaths.isScript({ virtualPath: f.path }) && folders.some((folder) => AssetPaths.isInside(f.path, folder)));
      if (done.scripts || scripts) await this.explorer.buildScripts();
      return done;
    });
  }

  /** Opens the project's folder of a package in the Asset Explorer. */
  show(item: PackageResponse): void {
    const folder = PackageLibraryService.foldersOf(this.installs().get(item.id)).find((f) => this.explorer.folderPaths().has(f));
    if (folder) this.explorer.navigate(folder);
  }

  async describe(item: PackageResponse, name: string, description: string): Promise<void> {
    await firstValueFrom(this.api.describe(item.id, { name, description }));
    await this.refresh();
  }

  async delete(item: PackageResponse): Promise<void> {
    await firstValueFrom(this.api.delete(item.id));
    await this.refresh();
  }

  private static foldersOf(install: PackageInstallResponse | undefined): string[] {
    return install ? [`${PACKAGES_DIR}/${install.folder}`, `${SCRIPT_PACKAGES_DIR}/${install.folder}`] : [];
  }

  private async takePicture(projectId: string, packageId: string, files: readonly FileEntry[]): Promise<void> {
    const source = PackagePicture.source(files);
    if (!source) return;
    const image = source.type === 'image' ? this.assets.getRawAssetContent(projectId, source.id) : this.assets.getThumbnail(projectId, source.id);
    const picture = await PackagePicture.draw(await firstValueFrom(image));
    if (picture) await firstValueFrom(this.api.savePicture(packageId, picture));
  }

  /** Reads the pictures that are new or changed, and lets go of the ones that are gone. */
  private async loadPictures(packages: readonly PackageResponse[]): Promise<void> {
    const wanted = new Map(packages.filter((p) => p.thumbnailAt).map((p) => [p.id, p.thumbnailAt!]));
    for (const id of this.pictureOf.keys()) if (!wanted.has(id)) this.setPicture(id, null);
    await Promise.all([...wanted].filter(([id, at]) => this.pictureOf.get(id) !== at).map(async ([id, at]) => {
      this.pictureOf.set(id, at);
      const blob = await firstValueFrom(this.api.picture(id)).catch(() => null);
      this.setPicture(id, blob);
      if (blob) this.pictureOf.set(id, at);
    }));
  }

  private setPicture(id: string, blob: Blob | null): void {
    const old = this.pictures().get(id);
    if (old) URL.revokeObjectURL(old);
    if (!blob) this.pictureOf.delete(id);
    this.pictures.update((map) => {
      const next = new Map(map);
      if (blob) next.set(id, URL.createObjectURL(blob));
      else next.delete(id);
      return next;
    });
  }
}
