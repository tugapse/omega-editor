import { AssetLike, FileEntry, AssetPaths } from 'src/editor/assets/explorer/asset-paths';
import { AssetTypes } from 'src/editor/assets/explorer/asset-types';
import { AssetTree } from 'src/editor/assets/explorer/asset-tree';
import { AssetFormat } from 'src/editor/assets/explorer/asset-format';

/**
 * Creates a FileEntry object from a given path string and optional extra metadata.
 * @param path The full path string of the asset.
 * @param extra Optional partial metadata to merge into the FileEntry.
 * @returns {FileEntry} The constructed FileEntry.
 */
function file(path: string, extra: Partial<AssetLike> = {}): FileEntry {
  return AssetTree.toFile({ id: path, filename: path.split('/').pop()!, virtualPath: path, assetType: AssetTypes.ofName(path), ...extra });
}

/**
 * @description Tests for the asset-paths utility functions.
 * @type {describe}
 */
describe('asset-paths', () => {
  it('knows which files are shown by a picture', () => {
    const shown = [file('Textures/a.png'), file('Fonts/b.otf'), file('Scenes/c.scene', { thumbnailAt: '2026-01-01' })];
    expect(shown.map((f) => AssetTree.hasPicture(f))).toEqual([true, true, true]);
    expect([file('Scenes/c.scene'), file('Scripts/d.ts')].some((f) => AssetTree.hasPicture(f))).toBe(false);
  });

  /**
   * @description Tests the AssetTypes.ofName function to ensure correct type derivation from file extensions.
   */
  it('derives types from extensions like the API', () => {
    expect(AssetTypes.ofName('wood.PNG')).toBe('image');
    expect(AssetTypes.ofName('ship.fbx')).toBe('model');
    expect(AssetTypes.ofName('main.ts')).toBe('code');
    expect(AssetTypes.ofName('Level.scene')).toBe('scene');
    expect(AssetTypes.ofName('Ship.prefab')).toBe('prefab');
    expect(AssetTypes.ofName('notes')).toBe('raw');
    expect(AssetTypes.ofName('.gitignore')).toBe('raw');
  });

  /**
   * @description Tests name splitting and renaming logic.
   */
  it('splits names and keeps the extension on rename', () => {
    expect(AssetPaths.split('wood.albedo.png')).toEqual({ base: 'wood.albedo', ext: '.png' });
    expect(AssetPaths.split('.hidden')).toEqual({ base: '.hidden', ext: '' });
    expect(AssetPaths.renamed('wood.png', 'rock', false)).toBe('rock.png');
    expect(AssetPaths.renamed('Textures', 'Images', true)).toBe('Images');
  });

  /**
   * @description Tests the name validation function to ensure only valid names pass.
   */
  it('validates names', () => {
    expect(AssetPaths.nameError('rock')).toBeNull();
    expect(AssetPaths.nameError('')).not.toBeNull();
    expect(AssetPaths.nameError(' rock')).not.toBeNull();
    expect(AssetPaths.nameError('a/b')).not.toBeNull();
    expect(AssetPaths.nameError('a:b')).not.toBeNull();
    expect(AssetPaths.nameError('..')).not.toBeNull();
    expect(AssetPaths.nameError('.trash')).not.toBeNull();
  });

  /**
   * @description Tests the logic for finding a unique, free name given a list of existing names.
   */
  it('finds a free name', () => {
    expect(AssetPaths.free('x.png', ['y.png'])).toBe('x.png');
    expect(AssetPaths.free('x.png', ['x.png', 'X (1).png'])).toBe('x (2).png');
    expect(AssetPaths.free('x (1).png', ['x (1).png'])).toBe('x (2).png');
    expect(AssetPaths.free('New Folder', ['New Folder'])).toBe('New Folder (1)');
  });

  /**
   * @description Tests functions related to file generation status and path containment.
   */
  it('knows generated files and folder membership', () => {
    expect(AssetPaths.isGenerated('Build/scripts.js')).toBeTrue();
    expect(AssetPaths.isGenerated('Build')).toBeTrue();
    expect(AssetPaths.isGenerated('Builds/x.js')).toBeFalse();
    expect(AssetPaths.isInside('Textures/a.png', 'Textures')).toBeTrue();
    expect(AssetPaths.isInside('Textures2/a.png', 'Textures')).toBeFalse();
    expect(AssetPaths.isInside('anything', '')).toBeTrue();
  });

  /**
   * @description Tests the logic for sorting uploaded files into predefined default folders.
   */
  it('sorts uploads at the root into default folders, never elsewhere', () => {
    expect(AssetPaths.uploadFolder('', 'rock.png')).toBe('Textures');
    expect(AssetPaths.uploadFolder('', 'ship.glb')).toBe('Models');
    expect(AssetPaths.uploadFolder('', 'notes.xyz')).toBe('');
    expect(AssetPaths.uploadFolder('Scenes', 'rock.png')).toBe('Scenes');
    expect(AssetPaths.uploadFolder('', 'rock.png', false)).toBe('');
  });

  /**
   * @description Tests the construction of a folder tree structure, including implicit and empty folders.
   */
  it('builds a folder-only tree with implicit and empty folders', () => {
    const files = [file('Textures/wood.png'), file('Models/Cars/red.fbx'), file('readme.md')];
    const tree = AssetTree.build(files, ['Audio', 'Models/Boats'], 'My Game');
    expect(tree.name).toBe('My Game');
    expect(tree.children.map((c) => c.name)).toEqual(['Audio', 'Models', 'Textures']);
    expect(tree.children[1].children.map((c) => c.path)).toEqual(['Models/Boats', 'Models/Cars']);
    expect([...AssetTree.folderPaths(files)].sort()).toEqual(['Models', 'Models/Cars', 'Textures']);
  });

  /**
   * @description Tests listing, searching, and sorting entries within a specified directory, ensuring folders are prioritized.
   */
  it('lists a folder, searches and sorts with folders first', () => {
    const files = [file('Textures/wood.png', { sizeBytes: 10 }), file('Textures/Rock.png', { sizeBytes: 50 }), file('Textures/Old/a.png')];
    const folders = AssetTree.folderPaths(files);
    const entries = AssetTree.entriesIn('Textures', files, folders);
    expect(entries.map((e) => e.name)).toEqual(['Old', 'wood.png', 'Rock.png']);
    expect(AssetTree.sort(entries, 'name').map((e) => e.name)).toEqual(['Old', 'Rock.png', 'wood.png']);
    expect(AssetTree.sort(entries, 'size', true).map((e) => e.name)).toEqual(['Old', 'Rock.png', 'wood.png']);
    expect(AssetTree.search('o', files, folders).map((e) => e.name)).toEqual(['Old', 'wood.png', 'Rock.png']);
    expect(AssetTree.search('  ', files, folders)).toEqual([]);
  });

  /**
   * @description Tests breadcrumb generation and file size formatting utilities.
   */
  it('makes breadcrumbs and formats sizes', () => {
    expect(AssetTree.breadcrumb('Models/Cars', 'Game')).toEqual([
      { name: 'Game', path: '' },
      { name: 'Models', path: 'Models' },
      { name: 'Cars', path: 'Models/Cars' },
    ]);
    expect(AssetFormat.bytes(0)).toBe('0 B');
    expect(AssetFormat.bytes(512)).toBe('512 B');
    expect(AssetFormat.bytes(1536)).toBe('1.5 KB');
    expect(AssetFormat.bytes(522573)).toBe('510 KB');
  });

  /**
   * @description Tests how trashed files are correctly associated with their original parent folder.
   */
  it('places trashed files by their original folder', () => {
    const entry = AssetTree.toFile({ id: '1', filename: 'a.png', virtualPath: '.trash/1/a.png', assetType: 'image', originalPath: 'Textures/a.png', deletedAt: 'x' });
    expect(entry.folder).toBe('Textures');
  });
});