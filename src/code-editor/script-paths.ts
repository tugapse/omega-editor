import { AssetResponse } from 'src/app/api/models/omega-api.models';
import { WorkspaceNode } from './asset-code.models';
import { scoped } from '../i18n/i18n';

const tr = scoped('code_editor.script_workspace');

/** User scripts are project assets under this folder; paths in the code editor are relative to it. */
export const SCRIPTS_DIR = 'Scripts/';
/** The script that must export `class Game extends Engine`. */
export const ENTRY_SCRIPT = 'main.ts';
/** Where the compiled bundle is saved as an asset, so a project opens without compiling. */
export const BUNDLE_DIR = 'Build/';
export const BUNDLE_FILE = 'scripts.js';
export const BUNDLE_PATH = BUNDLE_DIR + BUNDLE_FILE;

/** Paths and names of a project's scripts. */
export class ScriptPaths {
  /**
   * Checks if a given asset is a script asset located within the designated scripts directory.
   * @param asset The asset response object containing the virtual path.
   * @returns True if the asset path starts with SCRIPTS_DIR and ends with .ts or .js, false otherwise.
   */
  static isScript(asset: Pick<AssetResponse, 'virtualPath'>): boolean {
    return asset.virtualPath.startsWith(SCRIPTS_DIR) && /\.(ts|js)$/.test(asset.virtualPath);
  }

  /**
   * Converts a virtual path from the code editor format to a script path relative to Scripts/.
   * Example: `Scripts/behaviours/Player.ts` → `behaviours/Player.ts`.
   * @param virtualPath The full virtual path of the asset.
   * @returns The path relative to the Scripts/ directory.
   */
  static fromVirtual(virtualPath: string): string {
    return virtualPath.startsWith(SCRIPTS_DIR) ? virtualPath.slice(SCRIPTS_DIR.length) : virtualPath;
  }

  /**
   * Cleans a file name typed by the user into a script path relative to Scripts/:
   * forward slashes, no leading slash, always `.ts`. Returns null for empty names
   * and for `.`/`..` segments.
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
    return path;
  }

  /**
   * Folder tree for the code editor's side panel; folders first, then files, by name.
   * @param scriptPaths An array of script paths to build the tree structure from.
   * @returns A WorkspaceNode representing the root of the script workspace tree.
   */
  static tree(scriptPaths: string[]): WorkspaceNode {
    const root: WorkspaceNode = { name: tr('label.scripts'), relativePath: '', isDirectory: true, children: [] };

    for (const path of scriptPaths) {
      const parts = path.split('/');
      let node = root;
      parts.forEach((part, i) => {
        const relativePath = parts.slice(0, i + 1).join('/');
        const isDirectory = i < parts.length - 1;
        let child = node.children!.find((c) => c.name === part && c.isDirectory === isDirectory);
        if (!child) {
          child = { name: part, relativePath, isDirectory, ...(isDirectory ? { children: [] } : {}) };
          node.children!.push(child);
        }
        node = child;
      });
    }

    const sort = (node: WorkspaceNode): void => {
      node.children?.sort((a, b) => Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name));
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

