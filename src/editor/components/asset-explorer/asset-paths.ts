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

export interface FolderEntry {
  kind: 'folder';
  name: string;
  path: string;
  /** Folders are never missing or trashed (the fields exist so templates can test any entry). */
  missing?: undefined;
  deletedAt?: undefined;
}

export type AssetEntry = FileEntry | FolderEntry;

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

export type SortKey = 'name' | 'type' | 'size' | 'modified';

/** Files the editor generates (the compiled scripts): not renamed, moved or deleted by hand. */
export const GENERATED_FOLDER = 'Build';

/** Characters the API refuses in a name. */
const INVALID_NAME = /[<>:"|?*\\/\x00-\x1F]/;

/** Same table as the API's AssetTypes::assetType. */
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

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/** The asset type the API will give a file with this name. */
export function assetTypeOf(name: string): string {
  return TYPE_BY_EXTENSION[extensionOf(name)] ?? 'raw';
}

export function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? TYPE_LABELS['raw'];
}

export function typeIcon(type: string): string {
  return TYPE_ICONS[type] ?? TYPE_ICONS['raw'];
}

/** "wood.albedo.png" → { base: "wood.albedo", ext: ".png" }; ".gitignore" has no extension. */
export function splitName(name: string): { base: string; ext: string } {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return { base: name, ext: '' };
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

export function joinPath(folder: string, name: string): string {
  return folder ? `${folder}/${name}` : name;
}

export function parentPath(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
}

export function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

/** True when `path` is `folder` or inside it. */
export function isInside(path: string, folder: string): boolean {
  return folder === '' || path === folder || path.startsWith(folder + '/');
}

/** Files under Build/ are produced by the editor. */
export function isGenerated(path: string): boolean {
  return isInside(path, GENERATED_FOLDER) && path !== '';
}

/** Why a file or folder name cannot be used, or null when it is fine. */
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
 * The name a rename produces. Files keep their extension: the user edits the
 * base name only ("rock" on "wood.png" gives "rock.png").
 */
export function renamedName(oldName: string, newBase: string, isFolder: boolean): string {
  if (isFolder) return newBase;
  return newBase + splitName(oldName).ext;
}

/** "x.png" → the first of "x.png", "x (1).png", "x (2).png"… that is not in `taken`. */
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

/** Folder for an upload: the current one, or the type's default folder when uploading at the root. */
export function uploadFolder(currentFolder: string, fileName: string, sortAtRoot = true): string {
  if (currentFolder || !sortAtRoot) return currentFolder;
  return DEFAULT_FOLDERS[assetTypeOf(fileName)] ?? '';
}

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

/** Every folder path implied by the files plus the explicit (possibly empty) folders. */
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

/** The folder tree (folders only), sorted by name, rooted at the project (path ""). */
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

/** Subfolders and files directly in `folder`. */
export function entriesIn(folder: string, files: FileEntry[], folderPaths: Set<string>): AssetEntry[] {
  const subfolders: FolderEntry[] = [];
  for (const path of folderPaths) {
    if (parentPath(path) === folder) subfolders.push({ kind: 'folder', name: baseName(path), path });
  }
  return [...subfolders, ...files.filter((f) => parentPath(f.path) === folder)];
}

/** Files and folders anywhere in the project whose name contains `query` (case-insensitive). */
export function searchEntries(query: string, files: FileEntry[], folderPaths: Set<string>): AssetEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const folders: FolderEntry[] = [...folderPaths]
    .filter((p) => baseName(p).toLowerCase().includes(q))
    .map((path) => ({ kind: 'folder', name: baseName(path), path }));
  return [...folders, ...files.filter((f) => f.name.toLowerCase().includes(q))];
}

/** Folders first, then by the key; `desc` reverses within each group. */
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

export function entryKey(entry: AssetEntry): string {
  return entry.kind === 'file' ? entry.id : 'folder:' + entry.path;
}

/** The parts of a breadcrumb for `folder`: the root, then each folder down to it. */
export function breadcrumb(folder: string, rootName: string): { name: string; path: string }[] {
  const parts = [{ name: rootName, path: '' }];
  let path = '';
  for (const name of folder ? folder.split('/') : []) {
    path = joinPath(path, name);
    parts.push({ name, path });
  }
  return parts;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${i === 0 ? value : value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  return isNaN(date.getTime()) ? iso : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
