import { scoped } from '../../../i18n/i18n';
import { AssetKinds } from './asset-kinds';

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

/** Paths and names of assets. */
export class AssetPaths {
  /**
   * Extracts the file extension from a given name.
   * @param name The file name string.
   * @returns The extension (including the dot, or an empty string if none found).
   */
  static extension(name: string): string {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  }

  /**
   * Splits a file name into its base name and extension.
   * @param name The full file name.
   * @returns An object containing the base name and the extension (including the dot).
   */
  static split(name: string): { base: string; ext: string } {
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
  static join(folder: string, name: string): string {
    return folder ? `${folder}/${name}` : name;
  }

  /**
   * Returns the parent directory path of a given path.
   * @param path The full path.
   * @returns The parent path, or an empty string if the path is at the root.
   */
  static parent(path: string): string {
    const slash = path.lastIndexOf('/');
    return slash < 0 ? '' : path.slice(0, slash);
  }

  /**
   * Extracts the base name (the last component) from a full path.
   * @param path The full path.
   * @returns The name of the file or folder at the end of the path.
   */
  static baseName(path: string): string {
    return path.slice(path.lastIndexOf('/') + 1);
  }

  /**
   * Checks if a given path is within or is the specified folder.
   * @param path The path to check.
   * @param folder The folder path to check against.
   * @returns True if the path is inside or is the folder, false otherwise.
   */
  static isInside(path: string, folder: string): boolean {
    return folder === '' || path === folder || path.startsWith(folder + '/');
  }

  /**
   * Checks if a path falls within the editor's generated content folder.
   * @param path The path to check.
   * @returns True if the path is inside the GENERATED_FOLDER and is not the root path.
   */
  static isGenerated(path: string): boolean {
    return AssetPaths.isInside(path, GENERATED_FOLDER) && path !== '';
  }

  /**
   * Validates a name string against editor naming conventions.
   * @param name The name to validate.
   * @returns A localized error message string if invalid, or null if valid.
   */
  static nameError(name: string): string | null {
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
  static renamed(oldName: string, newBase: string, isFolder: boolean): string {
    if (isFolder) return newBase;
    return newBase + AssetPaths.split(oldName).ext;
  }

  /**
   * Finds the next available name for a file, ensuring it doesn't conflict with existing names.
   * @param name The initial name to check.
   * @param taken An iterable collection of names already in use.
   * @returns A unique name that is not present in the `taken` set.
   */
  static free(name: string, taken: Iterable<string>): string {
    const used = new Set(Array.from(taken, (n) => n.toLowerCase()));
    if (!used.has(name.toLowerCase())) return name;
    const { base, ext } = AssetPaths.split(name);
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
  static uploadFolder(currentFolder: string, fileName: string, sortAtRoot = true): string {
    if (currentFolder || !sortAtRoot) return currentFolder;
    return AssetKinds.ofExtension(AssetPaths.extension(fileName)).folder ?? '';
  }
}

