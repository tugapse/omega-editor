import { AssetResponse } from 'src/app/api/models/omega-api.models';
import { WorkspaceNode } from './asset-code.models';
import { scoped } from '../i18n/i18n';

const tr = scoped('code_editor.script_workspace');

/**
 * User scripts are project assets under this folder; paths in the code editor are relative to it.
 * Those elsewhere (a package's) go by their path from the project's root, with a `/` before it.
 */
export const SCRIPTS_DIR = 'Scripts/';
/** Packages may have scripts too, wherever they are inside. */
export const PACKAGES_ROOT = 'Packages/';
/** The script that must export `class Game extends Engine`. */
export const ENTRY_SCRIPT = 'main.ts';
/** Where the compiled bundle is saved as an asset, so a project opens without compiling. */
export const BUNDLE_DIR = 'Build/';
export const BUNDLE_FILE = 'scripts.js';
export const BUNDLE_PATH = BUNDLE_DIR + BUNDLE_FILE;

/** Paths and names of a project's scripts. */
export class ScriptPaths {
  /**
   * Whether an asset is one of the project's scripts: code under Scripts/ or in a package.
   * @param asset The asset response object containing the virtual path.
   */
  static isScript(asset: Pick<AssetResponse, 'virtualPath'>): boolean {
    return ScriptPaths.hasScripts(asset.virtualPath) && /\.(ts|js)$/.test(asset.virtualPath);
  }

  /**
   * An asset's path as the code editor has it: relative to Scripts/, or from the project's root.
   * Example: `Scripts/behaviours/Player.ts` → `behaviours/Player.ts`, `Packages/A/Door.ts` → `/Packages/A/Door.ts`.
   * @param virtualPath The full virtual path of the asset.
   */
  static fromVirtual(virtualPath: string): string {
    return virtualPath.startsWith(SCRIPTS_DIR) ? virtualPath.slice(SCRIPTS_DIR.length) : `/${virtualPath}`;
  }

  /** The asset's path of a script: the other way round of fromVirtual. */
  static toVirtual(path: string): string {
    return path.startsWith('/') ? path.slice(1) : SCRIPTS_DIR + path;
  }

  /** Whether scripts work at a place of the project: under Scripts/ and Packages/. */
  static hasScripts(virtualPath: string): boolean {
    return virtualPath.startsWith(SCRIPTS_DIR) || virtualPath.startsWith(PACKAGES_ROOT);
  }

  /** Whether a script came with a package: from Packages/, or from Scripts/Packages/ where the library puts them. */
  static isOfPackage(path: string): boolean {
    return path.startsWith(PACKAGES_ROOT) || path.startsWith(`/${PACKAGES_ROOT}`);
  }

  /**
   * The scripts whose types are checked when saving: a mistake in a package's own files does not
   * stop the project, unless they are being edited.
   */
  static toCheck(paths: readonly string[], editing: readonly string[]): string[] {
    return paths.filter((path) => !path.startsWith(`/${PACKAGES_ROOT}`) || editing.includes(path));
  }

  /**
   * Cleans a file name typed by the user into a script path relative to Scripts/:
   * forward slashes, no leading slash, always `.ts`. Returns null for empty names
   * and for `.`/`..` segments. In a package it keeps its path from the project's root.
   * @param input The raw string input from the user.
   * @returns The normalized script path string, or null if the input is invalid (empty or contains '.'/'..').
   */
  static normalize(input: string): string | null {
    const segments = input.trim().replace(/\\/g, '/').split('/').filter((s) => s !== '');
    if (segments.length === 0 || segments.some((s) => s === '.' || s === '..')) {
      return null;
    }
    let path = segments.join('/');
    if (!path.endsWith('.ts')) {
      path = path.replace(/\.[^./]*$/, '') + '.ts';
    }
    return input.startsWith(`/${PACKAGES_ROOT}`) ? `/${path}` : path;
  }

  /**
   * Folder tree for the code editor's side panel; folders first, then files, by name. Packages/ is at the end.
   * @param scriptPaths An array of script paths to build the tree structure from.
   * @returns A WorkspaceNode representing the root of the script workspace tree.
   */
  static tree(scriptPaths: string[]): WorkspaceNode {
    const root: WorkspaceNode = { name: tr('label.scripts'), relativePath: '', isDirectory: true, children: [] };

    for (const path of scriptPaths) {
      const fromRoot = path.startsWith('/') ? '/' : '';
      const parts = path.slice(fromRoot.length).split('/');
      let node = root;
      parts.forEach((part, i) => {
        const relativePath = fromRoot + parts.slice(0, i + 1).join('/');
        const isDirectory = i < parts.length - 1;
        let child = node.children!.find((c) => c.relativePath === relativePath && c.isDirectory === isDirectory);
        if (!child) {
          child = { name: part, relativePath, isDirectory, ...(isDirectory ? { children: [] } : {}) };
          node.children!.push(child);
        }
        node = child;
      });
    }

    const sort = (node: WorkspaceNode): void => {
      node.children?.sort((a, b) => Number(a.relativePath.startsWith('/')) - Number(b.relativePath.startsWith('/')) || Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name));
      node.children?.forEach(sort);
    };
    sort(root);
    return root;
  }

  /**
   * Generates a PascalCase class name suitable for a script based on its file path.
   * Example: `behaviours/player-input.ts` → `PlayerInput`.
   * @param scriptPath The full path of the script file.
   * @returns The derived class name string.
   */
  static className(scriptPath: string): string {
    const base = scriptPath.split('/').pop()!.replace(/\.ts$/, '');
    const name = base
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join('');
    return /^[A-Za-z_]/.test(name) ? name : `Script${name}`;
  }
}

