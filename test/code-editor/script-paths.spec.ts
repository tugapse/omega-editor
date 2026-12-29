import { ScriptBundling } from 'src/code-editor/script-bundling';
import { ScriptPaths } from 'src/code-editor/script-paths';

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
    expect(ScriptPaths.isScript({ virtualPath: 'Scripts/main.ts' })).toBeTrue();
    expect(ScriptPaths.isScript({ virtualPath: 'Scripts/a/b.js' })).toBeTrue();
    expect(ScriptPaths.isScript({ virtualPath: 'Build/scripts.js' })).toBeFalse();
    expect(ScriptPaths.isScript({ virtualPath: 'Scripts/readme.md' })).toBeFalse();
    expect(ScriptPaths.fromVirtual('Scripts/a/b.ts')).toBe('a/b.ts');
  });

  it('has the code of packages too, by its path from the root', () => {
    expect(ScriptPaths.isScript({ virtualPath: 'Packages/Hero/Scripts/Player.ts' })).toBeTrue();
    expect(ScriptPaths.isScript({ virtualPath: 'Packages/Hero/hero.png' })).toBeFalse();
    for (const path of ['Scripts/a/b.ts', 'Scripts/Packages/Hero/Player.ts', 'Packages/Hero/Player.ts']) {
      expect(ScriptPaths.toVirtual(ScriptPaths.fromVirtual(path))).toBe(path);
    }
    expect(ScriptPaths.fromVirtual('Packages/Hero/Player.ts')).toBe('/Packages/Hero/Player.ts');
    expect(ScriptPaths.normalize('/Packages/Hero/Door')).toBe('/Packages/Hero/Door.ts');
    expect(['/Packages/A/x.ts', 'Packages/A/x.ts', 'x.ts', '/Visual/x.ts'].map(ScriptPaths.isOfPackage)).toEqual([true, true, false, false]);
  });

  it('checks the types of a package only while it is edited', () => {
    const paths = ['main.ts', '/Packages/A/x.ts', '/Packages/A/y.ts'];
    expect(ScriptPaths.toCheck(paths, ['/Packages/A/y.ts'])).toEqual(['main.ts', '/Packages/A/y.ts']);
  });

  it('shows Packages/ at the end of the tree, apart from a folder of that name in Scripts/', () => {
    const tree = ScriptPaths.tree(['/Packages/A/x.ts', 'main.ts', 'Packages/B/y.ts']);
    expect(tree.children!.map((c) => c.relativePath)).toEqual(['Packages', 'main.ts', '/Packages']);
    expect(tree.children![2].children![0].children![0].relativePath).toBe('/Packages/A/x.ts');
  });

  /**
   * @description Tests the normalization of script paths, handling various formatting issues like casing,
   * whitespace, and path separators.
   * @type {import('@jest/globals').Test}
   */
  it('normalizes typed names', () => {
    expect(ScriptPaths.normalize('Player')).toBe('Player.ts');
    expect(ScriptPaths.normalize(' /behaviours\\Player.js ')).toBe('behaviours/Player.ts');
    expect(ScriptPaths.normalize('a//b.ts')).toBe('a/b.ts');
    expect(ScriptPaths.normalize('../x.ts')).toBeNull();
    expect(ScriptPaths.normalize('  ')).toBeNull();
  });

  /**
   * @description Tests the construction of the workspace tree, ensuring folders are prioritized and children are sorted correctly.
   * @type {import('@jest/globals').Test}
   */
  it('builds a sorted tree, folders first', () => {
    const tree = ScriptPaths.tree(['main.ts', 'behaviours/z.ts', 'behaviours/a.ts', 'b.ts']);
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
    expect(ScriptPaths.className('behaviours/player-input.ts')).toBe('PlayerInput');
    expect(ScriptPaths.className('3d.ts')).toBe('Script3d');
  });
});

/**
 * @description Tests the script resolution service, ensuring correct handling of relative imports
 * within the defined file structure.
 * @type {import('@jest/globals').Test}
 */
describe('ScriptBundling.resolve', () => {
  const files = new Map([
    ['main.ts', ''],
    ['behaviours/player.ts', ''],
    ['behaviours/index.ts', ''],
    ['util/math.js', ''],
    ['/Packages/Hero/Scripts/Player.ts', ''],
    ['/Packages/Hero/Scripts/Camera.ts', ''],
  ]);

  /**
   * @description Tests resolving relative imports when extensions are present or implied,
   * covering both directory and file lookups.
   * @type {import('@jest/globals').Test}
   */
  it('resolves relative imports with and without extensions', () => {
    expect(ScriptBundling.resolve(files, 'main.ts', './behaviours/player')).toBe('behaviours/player.ts');
    expect(ScriptBundling.resolve(files, 'main.ts', './behaviours')).toBe('behaviours/index.ts');
    expect(ScriptBundling.resolve(files, 'behaviours/player.ts', '../util/math')).toBe('util/math.js');
    expect(ScriptBundling.resolve(files, 'behaviours/player.ts', '../main.ts')).toBe('main.ts');
  });

  /**
   * @description Tests that the script resolver correctly returns null for missing files or paths that attempt to navigate outside the allowed 'Scripts/' root.
   * @type {import('@jest/globals').Test}
   */
  it('resolves imports inside a package, and between it and the project', () => {
    const player = '/Packages/Hero/Scripts/Player.ts';
    expect(ScriptBundling.resolve(files, player, './Camera')).toBe('/Packages/Hero/Scripts/Camera.ts');
    expect(ScriptBundling.resolve(files, 'main.ts', '../Packages/Hero/Scripts/Player')).toBe(player);
    expect(ScriptBundling.resolve(files, player, '../../../Scripts/util/math')).toBe('util/math.js');
  });

  it('rejects missing files and paths above Scripts/', () => {
    expect(ScriptBundling.resolve(files, 'main.ts', './nope')).toBeNull();
    expect(ScriptBundling.resolve(files, 'main.ts', '../outside')).toBeNull();
  });
});