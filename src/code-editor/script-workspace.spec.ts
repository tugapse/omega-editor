import { buildWorkspaceTree, classNameFor, isScriptAsset, normalizeScriptPath, toScriptPath } from './script-workspace';
import { resolveScript } from './browser-compiler.service';

/**
 * @description Tests the functionality of the script workspace utilities, including asset identification,
 * path normalization, tree building, and class name derivation.
 * @type {import('@jest/globals').Test}
 */
describe('script-workspace', () => {
  /**
   * @description Verifies that asset identification correctly filters files based on the 'Scripts/' directory structure.
   * @type {import('@jest/globals').Test}
   */
  it('keeps only code under Scripts/', () => {
    expect(isScriptAsset({ virtualPath: 'Scripts/main.ts' })).toBeTrue();
    expect(isScriptAsset({ virtualPath: 'Scripts/a/b.js' })).toBeTrue();
    expect(isScriptAsset({ virtualPath: 'Build/scripts.js' })).toBeFalse();
    expect(isScriptAsset({ virtualPath: 'Scripts/readme.md' })).toBeFalse();
    expect(toScriptPath('Scripts/a/b.ts')).toBe('a/b.ts');
  });

  /**
   * @description Tests the normalization of script paths, handling various formatting issues like casing,
   * whitespace, and path separators.
   * @type {import('@jest/globals').Test}
   */
  it('normalizes typed names', () => {
    expect(normalizeScriptPath('Player')).toBe('Player.ts');
    expect(normalizeScriptPath(' /behaviours\\Player.js ')).toBe('behaviours/Player.ts');
    expect(normalizeScriptPath('a//b.ts')).toBe('a/b.ts');
    expect(normalizeScriptPath('../x.ts')).toBeNull();
    expect(normalizeScriptPath('  ')).toBeNull();
  });

  /**
   * @description Tests the construction of the workspace tree, ensuring folders are prioritized and children are sorted correctly.
   * @type {import('@jest/globals').Test}
   */
  it('builds a sorted tree, folders first', () => {
    const tree = buildWorkspaceTree(['main.ts', 'behaviours/z.ts', 'behaviours/a.ts', 'b.ts']);
    expect(tree.children!.map((c) => c.name)).toEqual(['behaviours', 'b.ts', 'main.ts']);
    const folder = tree.children![0];
    expect(folder.isDirectory).toBeTrue();
    expect(folder.children!.map((c) => c.relativePath)).toEqual(['behaviours/a.ts', 'behaviours/z.ts']);
  });

  /**
   * @description Tests the derivation of PascalCase class names from file paths.
   * @type {import('@jest/globals').Test}
   */
  it('derives class names', () => {
    expect(classNameFor('behaviours/player-input.ts')).toBe('PlayerInput');
    expect(classNameFor('3d.ts')).toBe('Script3d');
  });
});

/**
 * @description Tests the script resolution service, ensuring correct handling of relative imports
 * within the defined file structure.
 * @type {import('@jest/globals').Test}
 */
describe('resolveScript', () => {
  const files = new Map([
    ['main.ts', ''],
    ['behaviours/player.ts', ''],
    ['behaviours/index.ts', ''],
    ['util/math.js', ''],
  ]);

  /**
   * @description Tests resolving relative imports when extensions are present or implied,
   * covering both directory and file lookups.
   * @type {import('@jest/globals').Test}
   */
  it('resolves relative imports with and without extensions', () => {
    expect(resolveScript(files, 'main.ts', './behaviours/player')).toBe('behaviours/player.ts');
    expect(resolveScript(files, 'main.ts', './behaviours')).toBe('behaviours/index.ts');
    expect(resolveScript(files, 'behaviours/player.ts', '../util/math')).toBe('util/math.js');
    expect(resolveScript(files, 'behaviours/player.ts', '../main.ts')).toBe('main.ts');
  });

  /**
   * @description Tests that the script resolver correctly returns null for missing files or paths that attempt to navigate outside the allowed 'Scripts/' root.
   * @type {import('@jest/globals').Test}
   */
  it('rejects missing files and paths above Scripts/', () => {
    expect(resolveScript(files, 'main.ts', './nope')).toBeNull();
    expect(resolveScript(files, 'main.ts', '../outside')).toBeNull();
  });
});