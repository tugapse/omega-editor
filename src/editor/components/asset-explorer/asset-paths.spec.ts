import {
  allFolderPaths,
  AssetLike,
  assetTypeOf,
  breadcrumb,
  buildFolderTree,
  entriesIn,
  FileEntry,
  formatBytes,
  freeName,
  isGenerated,
  isInside,
  nameError,
  renamedName,
  searchEntries,
  sortEntries,
  splitName,
  toFileEntry,
  uploadFolder,
} from './asset-paths';

function file(path: string, extra: Partial<AssetLike> = {}): FileEntry {
  return toFileEntry({ id: path, filename: path.split('/').pop()!, virtualPath: path, assetType: assetTypeOf(path), ...extra });
}

describe('asset-paths', () => {
  it('derives types from extensions like the API', () => {
    expect(assetTypeOf('wood.PNG')).toBe('image');
    expect(assetTypeOf('ship.fbx')).toBe('model');
    expect(assetTypeOf('main.ts')).toBe('code');
    expect(assetTypeOf('Level.scene')).toBe('scene');
    expect(assetTypeOf('Ship.prefab')).toBe('prefab');
    expect(assetTypeOf('notes')).toBe('raw');
    expect(assetTypeOf('.gitignore')).toBe('raw');
  });

  it('splits names and keeps the extension on rename', () => {
    expect(splitName('wood.albedo.png')).toEqual({ base: 'wood.albedo', ext: '.png' });
    expect(splitName('.hidden')).toEqual({ base: '.hidden', ext: '' });
    expect(renamedName('wood.png', 'rock', false)).toBe('rock.png');
    expect(renamedName('Textures', 'Images', true)).toBe('Images');
  });

  it('validates names', () => {
    expect(nameError('rock')).toBeNull();
    expect(nameError('')).not.toBeNull();
    expect(nameError(' rock')).not.toBeNull();
    expect(nameError('a/b')).not.toBeNull();
    expect(nameError('a:b')).not.toBeNull();
    expect(nameError('..')).not.toBeNull();
    expect(nameError('.trash')).not.toBeNull();
  });

  it('finds a free name', () => {
    expect(freeName('x.png', ['y.png'])).toBe('x.png');
    expect(freeName('x.png', ['x.png', 'X (1).png'])).toBe('x (2).png');
    expect(freeName('x (1).png', ['x (1).png'])).toBe('x (2).png');
    expect(freeName('New Folder', ['New Folder'])).toBe('New Folder (1)');
  });

  it('knows generated files and folder membership', () => {
    expect(isGenerated('Build/scripts.js')).toBeTrue();
    expect(isGenerated('Build')).toBeTrue();
    expect(isGenerated('Builds/x.js')).toBeFalse();
    expect(isInside('Textures/a.png', 'Textures')).toBeTrue();
    expect(isInside('Textures2/a.png', 'Textures')).toBeFalse();
    expect(isInside('anything', '')).toBeTrue();
  });

  it('sorts uploads at the root into default folders, never elsewhere', () => {
    expect(uploadFolder('', 'rock.png')).toBe('Textures');
    expect(uploadFolder('', 'ship.glb')).toBe('Models');
    expect(uploadFolder('', 'notes.xyz')).toBe('');
    expect(uploadFolder('Scenes', 'rock.png')).toBe('Scenes');
    expect(uploadFolder('', 'rock.png', false)).toBe('');
  });

  it('builds a folder-only tree with implicit and empty folders', () => {
    const files = [file('Textures/wood.png'), file('Models/Cars/red.fbx'), file('readme.md')];
    const tree = buildFolderTree(files, ['Audio', 'Models/Boats'], 'My Game');
    expect(tree.name).toBe('My Game');
    expect(tree.children.map((c) => c.name)).toEqual(['Audio', 'Models', 'Textures']);
    expect(tree.children[1].children.map((c) => c.path)).toEqual(['Models/Boats', 'Models/Cars']);
    expect([...allFolderPaths(files)].sort()).toEqual(['Models', 'Models/Cars', 'Textures']);
  });

  it('lists a folder, searches and sorts with folders first', () => {
    const files = [file('Textures/wood.png', { sizeBytes: 10 }), file('Textures/Rock.png', { sizeBytes: 50 }), file('Textures/Old/a.png')];
    const folders = allFolderPaths(files);
    const entries = entriesIn('Textures', files, folders);
    expect(entries.map((e) => e.name)).toEqual(['Old', 'wood.png', 'Rock.png']);
    expect(sortEntries(entries, 'name').map((e) => e.name)).toEqual(['Old', 'Rock.png', 'wood.png']);
    expect(sortEntries(entries, 'size', true).map((e) => e.name)).toEqual(['Old', 'Rock.png', 'wood.png']);
    expect(searchEntries('o', files, folders).map((e) => e.name)).toEqual(['Old', 'wood.png', 'Rock.png']);
    expect(searchEntries('  ', files, folders)).toEqual([]);
  });

  it('makes breadcrumbs and formats sizes', () => {
    expect(breadcrumb('Models/Cars', 'Game')).toEqual([
      { name: 'Game', path: '' },
      { name: 'Models', path: 'Models' },
      { name: 'Cars', path: 'Models/Cars' },
    ]);
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(522573)).toBe('510 KB');
  });

  it('places trashed files by their original folder', () => {
    const entry = toFileEntry({ id: '1', filename: 'a.png', virtualPath: '.trash/1/a.png', assetType: 'image', originalPath: 'Textures/a.png', deletedAt: 'x' });
    expect(entry.folder).toBe('Textures');
  });
});
