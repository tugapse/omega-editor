import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.asset_paths');

/**
 * Pure helpers for the Asset Explorer: paths, names, types, the folder tree
 * and the entries of a folder. No Angular, so they are easy to test.
 *
 * Paths are the API's virtual paths: "Textures/wood.png", no leading slash.
 * The project root is "".
 */

/** A file of the project, as the explorer shows it. */
export interface FileEntry {
  kind: 'file';
  id: string;
  name: string;
  /** Full virtual path ("Textures/wood.png"). */
  path: string;
  /** Folder that holds it ("Textures", "" for the root). */
  folder: string;
  type: string;
  size: number;
  mimeType: string;
  sha256: string;
  updatedAt: string;
  /** The row exists but the file is gone from storage. */
  missing?: boolean;
  /** Set in the trash view. */
  deletedAt?: string;
  originalPath?: string;
  /** Scenes and prefabs: when their picture was taken. */
  thumbnailAt?: string;
}

/** Represents a folder entry in the asset explorer. */
export interface FolderEntry {
  kind: 'folder';
  name: string;
  path: string;
  /** Folders are never missing or trashed (the fields exist so templates can test any entry). */
  missing?: undefined;
  deletedAt?: undefined;
}

/** Union type representing any entry (file or folder) in the asset explorer. */
export type AssetEntry = FileEntry | FolderEntry;

/** Represents a node in the hierarchical folder tree. */
export interface FolderNode {
  name: string;
  path: string;
  children: FolderNode[];
}

/** Minimal shape of the API's AssetResponse that the explorer needs. */
export interface AssetLike {
  id: string;
  filename: string;
  virtualPath: string;
  assetType: string;
  sizeBytes?: number;
  mimeType?: string;
  sha256?: string;
  updatedAt?: string;
  missing?: boolean;
  deletedAt?: string;
  originalPath?: string;
  thumbnailAt?: string;
}

/** Defines the possible keys for sorting asset entries. */
export type SortKey = 'name' | 'type' | 'size' | 'modified';

/** Files the editor generates (the compiled scripts): not renamed, moved or deleted by hand. */
export const GENERATED_FOLDER = 'Build';

/** Characters the API refuses in a name. */
const INVALID_NAME = /[<>:"|?*\\/\x00-\x1F]/;

/** Same table as the API's AssetTypes::assetType. Maps file extensions to asset types. */
const TYPE_BY_EXTENSION: Record<string, string> = {
  scene: 'scene',
  prefab: 'prefab',
  png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', gif: 'image', bmp: 'image', svg: 'image',
  ts: 'code', js: 'code',
  wav: 'audio', mp3: 'audio', ogg: 'audio', flac: 'audio', m4a: 'audio',
  fbx: 'model', dae: 'model', glb: 'model', gltf: 'model', obj: 'model',
  ttf: 'font', otf: 'font', woff: 'font', woff2: 'font',
  mat: 'text', json: 'text', txt: 'text', md: 'text',
  glsl: 'text', vert: 'text', frag: 'text', mtl: 'text',
};

/** Readable type names for the UI. */
export const TYPE_LABELS: Record<string, string> = {
  get scene() { return tr('type_label.scene'); },
  get prefab() { return tr('type_label.prefab'); },
  get image() { return tr('type_label.image'); },
  get code() { return tr('type_label.script'); },
  get audio() { return tr('type_label.audio'); },
  get model() { return tr('type_label.model'); },
  get font() { return tr('type_label.font'); },
  get text() { return tr('type_label.text'); },
  get raw() { return tr('type_label.file'); },
  get folder() { return tr('type_label.folder'); },
};

/** Font Awesome icon per type. */
export const TYPE_ICONS: Record<string, string> = {
  scene: 'fa-film',
  prefab: 'fa-cubes',
  image: 'fa-image',
  code: 'fa-file-code',
  audio: 'fa-headphones',
  model: 'fa-cube',
  font: 'fa-font',
  text: 'fa-file-lines',
  raw: 'fa-file',
  folder: 'fa-folder',
};

/** Where uploads made at the project root go, by type. */
const DEFAULT_FOLDERS: Record<string, string> = {
  image: 'Textures',
  model: 'Models',
  get audio() { return tr('type_label.audio'); },
  scene: 'Scenes',
  code: 'Scripts',
  font: 'Fonts',
};

/**
 * Extracts the file extension from a given name.
 * @param name The file name string.
 * @returns The extension (including the dot, or an empty string if none found).
 */
export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/**
 * Determines the asset type based on the file name's extension.
 * @param name The file name string.
 * @returns The corresponding asset type string, defaulting to 'raw'.
 */
export function assetTypeOf(name: string): string {
  return TYPE_BY_EXTENSION[extensionOf(name)] ?? 'raw';
}

/**
 * Retrieves the user-friendly label for a given asset type.
 * @param type The asset type string.
 * @returns The localized label, defaulting to the 'raw' label.
 */
export function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? TYPE_LABELS['raw'];
}

/**
 * Retrieves the Font Awesome icon class name for a given asset type.
 * @param type The asset type string.
 * @returns The icon class name, defaulting to the 'raw' icon.
 */
export function typeIcon(type: string): string {
  return TYPE_ICONS[type] ?? TYPE_ICONS['raw'];
}

/**
 * Splits a file name into its base name and extension.
 * @param name The full file name.
 * @returns An object containing the base name and the extension (including the dot).
 */
export function splitName(name: string): { base: string; ext: string } {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return { base: name, ext: '' };
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

/**
 * Joins a folder path and a file/folder name to create a full path.
 * @param folder The parent folder path (can be empty for root).
 * @param name The name of the item.
 * @returns The combined path string.
 */
export function joinPath(folder: string, name: string): string {
  return folder ? `${folder}/${name}` : name;
}

/**
 * Returns the parent directory path of a given path.
 * @param path The full path.
 * @returns The parent path, or an empty string if the path is at the root.
 */
export function parentPath(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
}

/**
 * Extracts the base name (the last component) from a full path.
 * @param path The full path.
 * @returns The name of the file or folder at the end of the path.
 */
export function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

/**
 * Checks if a given path is within or is the specified folder.
 * @param path The path to check.
 * @param folder The folder path to check against.
 * @returns True if the path is inside or is the folder, false otherwise.
 */
export function isInside(path: string, folder: string): boolean {
  return folder === '' || path === folder || path.startsWith(folder + '/');
}

/**
 * Checks if a path falls within the editor's generated content folder.
 * @param path The path to check.
 * @returns True if the path is inside the GENERATED_FOLDER and is not the root path.
 */
export function isGenerated(path: string): boolean {
  return isInside(path, GENERATED_FOLDER) && path !== '';
}

/**
 * Validates a name string against editor naming conventions.
 * @param name The name to validate.
 * @returns A localized error message string if invalid, or null if valid.
 */
export function nameError(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return tr('error.name_empty');
  if (trimmed !== name) return tr('error.name_space');
  if (trimmed === '.' || trimmed.includes('..')) return tr('error.name_dot_dot');
  if (INVALID_NAME.test(trimmed)) return tr('error.name_invalid_chars');
  if (trimmed.toLowerCase() === '.trash') return tr('error.name_trash_reserved');
  return null;
}

/**
 * Generates the resulting name after a rename operation.
 * Files retain their original extension; only the base name is changed.
 * @param oldName The original name.
 * @param newBase The new base name provided by the user.
 * @param isFolder True if the item being renamed is a folder.
 * @returns The new, fully qualified name.
 */
export function renamedName(oldName: string, newBase: string, isFolder: boolean): string {
  if (isFolder) return newBase;
  return newBase + splitName(oldName).ext;
}

/**
 * Finds the next available name for a file, ensuring it doesn't conflict with existing names.
 * @param name The initial name to check.
 * @param taken An iterable collection of names already in use.
 * @returns A unique name that is not present in the `taken` set.
 */
export function freeName(name: string, taken: Iterable<string>): string {
  const used = new Set(Array.from(taken, (n) => n.toLowerCase()));
  if (!used.has(name.toLowerCase())) return name;
  const { base, ext } = splitName(name);
  const stem = base.replace(/ \(\d+\)$/, '');
  for (let i = 1; ; i++) {
    const candidate = `${stem} (${i})${ext}`;
    if (!used.has(candidate.toLowerCase())) return candidate;
  }
}

/**
 * Determines the appropriate folder for a new upload.
 * @param currentFolder The folder where the upload is currently being performed.
 * @param fileName The name of the file being uploaded.
 * @param sortAtRoot If true, uses default type folders if uploading at the root.
 * @returns The target folder path.
 */
export function uploadFolder(currentFolder: string, fileName: string, sortAtRoot = true): string {
  if (currentFolder || !sortAtRoot) return currentFolder;
  return DEFAULT_FOLDERS[assetTypeOf(fileName)] ?? '';
}

/**
 * Converts an AssetLike object (from the API) into a FileEntry object used by the explorer UI.
 * @param asset The raw asset data from the API.
 * @returns A structured FileEntry object.
 */
export function toFileEntry(asset: AssetLike): FileEntry {
  return {
    kind: 'file',
    id: asset.id,
    name: asset.filename || baseName(asset.virtualPath),
    path: asset.virtualPath,
    folder: parentPath(asset.originalPath ?? asset.virtualPath),
    type: asset.assetType || assetTypeOf(asset.filename),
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
export function allFolderPaths(files: Pick<FileEntry, 'path'>[], folders: string[] = []): Set<string> {
  const paths = new Set<string>();
  const add = (folder: string) => {
    while (folder && !paths.has(folder)) {
      paths.add(folder);
      folder = parentPath(folder);
    }
  };
  files.forEach((f) => add(parentPath(f.path)));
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
export function buildFolderTree(files: Pick<FileEntry, 'path'>[], folders: string[], rootName: string): FolderNode {
  const root: FolderNode = { name: rootName, path: '', children: [] };
  const nodes = new Map<string, FolderNode>([['', root]]);
  const sorted = [...allFolderPaths(files, folders)].sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
  for (const path of sorted) {
    const node: FolderNode = { name: baseName(path), path, children: [] };
    nodes.set(path, node);
    nodes.get(parentPath(path))!.children.push(node);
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
export function entriesIn(folder: string, files: FileEntry[], folderPaths: Set<string>): AssetEntry[] {
  const subfolders: FolderEntry[] = [];
  for (const path of folderPaths) {
    if (parentPath(path) === folder) subfolders.push({ kind: 'folder', name: baseName(path), path });
  }
  return [...subfolders, ...files.filter((f) => parentPath(f.path) === folder)];
}

/**
 * Searches all assets (files and folders) whose name contains the given query string, case-insensitively.
 * @param query The search term.
 * @param files An array of all file entries in the project.
 * @param folderPaths A Set containing all known folder paths.
 * @returns An array of matching AssetEntry objects.
 */
export function searchEntries(query: string, files: FileEntry[], folderPaths: Set<string>): AssetEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const folders: FolderEntry[] = [...folderPaths]
    .filter((p) => baseName(p).toLowerCase().includes(q))
    .map((path) => ({ kind: 'folder', name: baseName(path), path }));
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
export function sortEntries(entries: AssetEntry[], key: SortKey, desc = false): AssetEntry[] {
  const byName = (a: AssetEntry, b: AssetEntry) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  const compare = (a: AssetEntry, b: AssetEntry): number => {
    if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1;
    let result = 0;
    if (a.kind === 'file' && b.kind === 'file') {
      if (key === 'type') result = typeLabel(a.type).localeCompare(typeLabel(b.type));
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
export function entryKey(entry: AssetEntry): string {
  return entry.kind === 'file' ? entry.id : 'folder:' + entry.path;
}

/**
 * Generates the sequence of breadcrumb parts leading up to a specific folder.
 * @param folder The target folder path.
 * @param rootName The name of the project root.
 * @returns An array of objects detailing the name and path for each segment of the breadcrumb.
 */
export function breadcrumb(folder: string, rootName: string): { name: string; path: string }[] {
  const parts = [{ name: rootName, path: '' }];
  let path = '';
  for (const name of folder ? folder.split('/') : []) {
    path = joinPath(path, name);
    parts.push({ name, path });
  }
  return parts;
}

/**
 * Formats a raw byte count into a human-readable string (e.g., "1.5 MB").
 * @param bytes The size in bytes.
 * @returns A formatted string representation of the size.
 */
export function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${i === 0 ? value : value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

/**
 * Converts an ISO date string into a localized, readable date and time string.
 * @param iso The ISO date string.
 * @returns A formatted date string, or an empty string if the input is invalid.
 */
export function formatDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  return isNaN(date.getTime()) ? iso : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}