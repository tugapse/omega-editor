import { AssetTypes } from './asset-types';
import { FileEntry, FolderEntry, AssetEntry, FolderNode, AssetLike, SortKey, AssetPaths } from './asset-paths';

/** The folders and files of the explorer. */
export class AssetTree {
  /** A file shown by a picture: images and fonts are drawn here, scenes and prefabs have one taken when saved, shader graphs get one made when they have none. */
  static hasPicture(file: FileEntry): boolean {
    return file.type === 'image' || file.type === 'font' || file.type === 'shadergraph' || !!file.thumbnailAt;
  }

  /**
   * Converts an AssetLike object (from the API) into a FileEntry object used by the explorer UI.
   * @param asset The raw asset data from the API.
   * @returns A structured FileEntry object.
   */
  static toFile(asset: AssetLike): FileEntry {
    const name = asset.filename || AssetPaths.baseName(asset.virtualPath);
    const byExt = AssetTypes.ofName(name);
    const type = (!asset.assetType || asset.assetType === 'raw' || asset.assetType === 'text') && byExt !== 'raw'
      ? byExt
      : (asset.assetType || byExt);
    return {
      kind: 'file',
      id: asset.id,
      name,
      path: asset.virtualPath,
      folder: AssetPaths.parent(asset.originalPath ?? asset.virtualPath),
      type,
      size: asset.sizeBytes ?? 0,
      mimeType: asset.mimeType ?? '',
      sha256: asset.sha256 ?? '',
      updatedAt: asset.updatedAt ?? '',
      missing: asset.missing || undefined,
      deletedAt: asset.deletedAt,
      originalPath: asset.originalPath,
      thumbnailAt: asset.thumbnailAt,
    };
  }

  /**
   * Calculates all unique folder paths implied by a list of files and explicit folders.
   * @param files An array of FileEntry objects.
   * @param folders An array of explicitly provided folder paths.
   * @returns A Set containing all necessary folder paths, including the root path "".
   */
  static folderPaths(files: Pick<FileEntry, 'path'>[], folders: string[] = []): Set<string> {
    const paths = new Set<string>();
    const add = (folder: string) => {
      while (folder && !paths.has(folder)) {
        paths.add(folder);
        folder = AssetPaths.parent(folder);
      }
    };
    files.forEach((f) => add(AssetPaths.parent(f.path)));
    folders.forEach((f) => add(f));
    return paths;
  }

  /**
   * Constructs the complete folder tree structure from file paths and explicit folder paths.
   * @param files An array of FileEntry objects (used to determine file locations).
   * @param folders An array of explicitly provided folder paths.
   * @param rootName The name to assign to the project root node.
   * @returns The root FolderNode representing the entire project structure.
   */
  static build(files: Pick<FileEntry, 'path'>[], folders: string[], rootName: string): FolderNode {
    const root: FolderNode = { name: rootName, path: '', children: [] };
    const nodes = new Map<string, FolderNode>([['', root]]);
    const sorted = [...AssetTree.folderPaths(files, folders)].sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
    for (const path of sorted) {
      const node: FolderNode = { name: AssetPaths.baseName(path), path, children: [] };
      nodes.set(path, node);
      nodes.get(AssetPaths.parent(path))!.children.push(node);
    }
    const sortTree = (node: FolderNode) => {
      node.children.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
      node.children.forEach(sortTree);
    };
    sortTree(root);
    return root;
  }

  /**
   * Retrieves all asset entries (files and subfolders) directly contained within a specified folder.
   * @param folder The path of the folder to inspect.
   * @param files An array of all file entries in the project.
   * @param folderPaths A Set containing all known folder paths.
   * @returns An array of AssetEntry objects located directly in the specified folder.
   */
  static entriesIn(folder: string, files: FileEntry[], folderPaths: Set<string>): AssetEntry[] {
    const subfolders: FolderEntry[] = [];
    for (const path of folderPaths) {
      if (AssetPaths.parent(path) === folder) subfolders.push({ kind: 'folder', name: AssetPaths.baseName(path), path });
    }
    return [...subfolders, ...files.filter((f) => AssetPaths.parent(f.path) === folder)];
  }

  /**
   * Searches all assets (files and folders) whose name contains the given query string, case-insensitively.
   * @param query The search term.
   * @param files An array of all file entries in the project.
   * @param folderPaths A Set containing all known folder paths.
   * @returns An array of matching AssetEntry objects.
   */
  static search(query: string, files: FileEntry[], folderPaths: Set<string>): AssetEntry[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const folders: FolderEntry[] = [...folderPaths]
      .filter((p) => AssetPaths.baseName(p).toLowerCase().includes(q))
      .map((path) => ({ kind: 'folder', name: AssetPaths.baseName(path), path }));
    return [...folders, ...files.filter((f) => f.name.toLowerCase().includes(q))];
  }

  /**
   * Sorts an array of asset entries based on a specified key.
   * Folders always appear before files. Sorting within groups is handled by the key.
   * @param entries The array of AssetEntry objects to sort.
   * @param key The criteria for sorting ('name', 'type', 'size', or 'modified').
   * @param desc If true, the sorting order is reversed (descending).
   * @returns A new, sorted array of AssetEntry objects.
   */
  static sort(entries: AssetEntry[], key: SortKey, desc = false): AssetEntry[] {
    const byName = (a: AssetEntry, b: AssetEntry) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
    const compare = (a: AssetEntry, b: AssetEntry): number => {
      if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1;
      let result = 0;
      if (a.kind === 'file' && b.kind === 'file') {
        if (key === 'type') result = AssetTypes.label(a.type).localeCompare(AssetTypes.label(b.type));
        else if (key === 'size') result = a.size - b.size;
        else if (key === 'modified') result = a.updatedAt.localeCompare(b.updatedAt);
      }
      result ||= byName(a, b);
      return desc ? -result : result;
    };
    return [...entries].sort(compare);
  }

  /**
   * Generates a unique key for an asset entry for use in maps or sets.
   * @param entry The AssetEntry.
   * @returns A string key, distinguishing between files (using ID) and folders (using path).
   */
  static key(entry: AssetEntry): string {
    return entry.kind === 'file' ? entry.id : 'folder:' + entry.path;
  }

  /**
   * Generates the sequence of breadcrumb parts leading up to a specific folder.
   * @param folder The target folder path.
   * @param rootName The name of the project root.
   * @returns An array of objects detailing the name and path for each segment of the breadcrumb.
   */
  static breadcrumb(folder: string, rootName: string): { name: string; path: string }[] {
    const parts = [{ name: rootName, path: '' }];
    let path = '';
    for (const name of folder ? folder.split('/') : []) {
      path = AssetPaths.join(path, name);
      parts.push({ name, path });
    }
    return parts;
  }
}
