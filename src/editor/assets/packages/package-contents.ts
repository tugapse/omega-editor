import { AssetRefs } from 'src/game-build/asset-refs';
import { ENTRY_SCRIPT, SCRIPTS_DIR, ScriptPaths } from 'src/code-editor/script-paths';
import { AssetCompanions } from '../explorer/asset-companions';
import { AssetKinds } from '../explorer/asset-kinds';
import { AssetEntry, AssetPaths, FileEntry } from '../explorer/asset-paths';
import { PackageScripts } from './package-scripts';

/** Larger texts are not searched for references. */
const MAX_TEXT_BYTES = 10 * 1024 * 1024;

/** Each project has one of its own. */
const PROJECT_TYPES = new Set(['project', 'quality']);

/** What goes in a package. */
export interface PackageContents {
  /** What was chosen. */
  files: FileEntry[];
  /** What the chosen files need from elsewhere in the project. */
  needed: FileEntry[];
  /** Chosen files that belong to the project itself: its settings, its main.ts, its compiled scripts. */
  leftOut: FileEntry[];
  /** Files that need what the package cannot have: assets the project no longer has, or its main.ts. */
  broken: FileEntry[];
}

/** Finds the files of a package: those chosen, and everything they need to work in another project. */
export class PackageContentsFinder {
  private readonly byId: Map<string, FileEntry>;
  private readonly byPath: Map<string, FileEntry>;
  private readonly found = new Map<string, FileEntry>();
  private readonly broken = new Set<FileEntry>();
  private queue: FileEntry[] = [];
  private scripts: Promise<{ sources: Map<string, string>; byClass: Map<string, string> }> | null = null;

  /**
   * @param all Every file of the project.
   * @param read Reads a file's text.
   */
  constructor(
    private readonly all: readonly FileEntry[],
    private readonly read: (file: FileEntry) => Promise<string>,
  ) {
    this.byId = new Map(all.map((f) => [f.id.toLowerCase(), f]));
    this.byPath = new Map(all.map((f) => [f.path, f]));
  }

  /** Whether a file belongs to its project and never goes to another. */
  static isProjects(file: FileEntry): boolean {
    return PROJECT_TYPES.has(file.type) || AssetPaths.isGenerated(file.path) || file.path === SCRIPTS_DIR + ENTRY_SCRIPT;
  }

  /**
   * The files of some folders and files, and what they need.
   * @param chosen The folders and files.
   */
  async find(chosen: readonly AssetEntry[]): Promise<PackageContents> {
    const inside = this.all.filter((f) => !f.missing && chosen.some((c) => (c.kind === 'folder' ? AssetPaths.isInside(f.path, c.path) : c.id === f.id)));
    const files = inside.filter((f) => !PackageContentsFinder.isProjects(f));
    files.forEach((f) => this.add(f));
    // A file goes with the engine's file beside it, though the explorer does not show it.
    const own = new Set([...this.found.keys()]);

    while (this.queue.length) {
      const batch = this.queue.splice(0, 6);
      await Promise.all(batch.map((file) => this.follow(file)));
    }
    const found = [...this.found.values()];
    return {
      files: found.filter((f) => own.has(f.id)),
      needed: found.filter((f) => !own.has(f.id)),
      leftOut: inside.filter((f) => PackageContentsFinder.isProjects(f) && !AssetPaths.isGenerated(f.path)),
      broken: [...this.broken],
    };
  }

  private add(file: FileEntry | undefined): void {
    if (!file || file.missing || this.found.has(file.id) || PackageContentsFinder.isProjects(file)) return;
    this.found.set(file.id, file);
    this.queue.push(file);
    // The engine's file and the editor's one it was made from (a graph and its .shader.json) go together.
    const beside = this.all.filter((f) => f.folder === file.folder);
    AssetCompanions.of([file], beside).forEach((f) => this.add(f));
    beside.filter((f) => AssetCompanions.of([f], [file]).length).forEach((f) => this.add(f));
  }

  /** Adds what a file refers to. */
  private async follow(file: FileEntry): Promise<void> {
    if (!AssetKinds.ofExtension(AssetPaths.extension(file.name)).text || file.size > MAX_TEXT_BYTES) return;
    const script = PackageScripts.pathOf(file.path);
    const text = script === null ? await this.read(file) : (await this.projectScripts()).sources.get(script)!;
    for (const id of AssetRefs.of(text)) {
      const asset = this.byId.get(id);
      if (!asset || asset.missing) this.broken.add(file);
      else this.add(asset);
    }
    if (script !== null) {
      const { sources } = await this.projectScripts();
      for (const path of PackageScripts.imports(text, script, sources)) {
        if (path === ENTRY_SCRIPT) this.broken.add(file);
        else this.addScript(path);
      }
    } else if (file.type === 'scene' || file.type === 'prefab') {
      const { byClass } = await this.projectScripts();
      for (const name of PackageScripts.classNames(text)) {
        const path = byClass.get(name);
        if (path) this.addScript(path);
      }
    }
  }

  private addScript(path: string): void {
    this.add(this.byPath.get(ScriptPaths.toVirtual(path)));
  }

  /** The project's scripts, read once and only when something may need them. */
  private projectScripts(): Promise<{ sources: Map<string, string>; byClass: Map<string, string> }> {
    this.scripts ??= (async () => {
      const files = this.all.filter((f) => !f.missing && PackageScripts.pathOf(f.path) !== null);
      const sources = new Map(await Promise.all(files.map(async (f) => [PackageScripts.pathOf(f.path)!, await this.read(f)] as const)));
      return { sources, byClass: PackageScripts.byClassName(sources) };
    })();
    return this.scripts;
  }
}
