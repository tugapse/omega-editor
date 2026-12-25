import { AssetEntry, FileEntry } from '@editor/assets/explorer/asset-paths';
import { AssetTree } from '@editor/assets/explorer/asset-tree';
import { AssetTypes } from '@editor/assets/explorer/asset-types';
import { PackageContents, PackageContentsFinder } from '@editor/assets/packages/package-contents';

/** A project's files by path, with their texts. Ids are made from their order. */
class FakeProject {
  readonly files: FileEntry[];
  readonly reads: string[] = [];

  constructor(private readonly texts: Record<string, string>) {
    this.files = Object.keys(texts).map((path) => {
      const filename = path.split('/').pop()!;
      return AssetTree.toFile({ id: FakeProject.id(Object.keys(texts).indexOf(path)), filename, virtualPath: path, assetType: AssetTypes.ofName(filename) });
    });
  }

  static id(index: number): string {
    return `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`;
  }

  /** The contents of a package with these folders (ending in "/") and files. */
  find(...paths: string[]): Promise<PackageContents> {
    const chosen = paths.map((path): AssetEntry => {
      const folder = path.replace(/\/$/, '');
      return path.endsWith('/') ? { kind: 'folder', path: folder, name: folder.split('/').pop()! } : this.files.find((f) => f.path === path)!;
    });
    return new PackageContentsFinder(this.files, async (file) => {
      this.reads.push(file.path);
      return this.texts[file.path];
    }).find(chosen);
  }
}

const paths = (files: FileEntry[]) => files.map((f) => f.path).sort();
const uri = (index: number) => `asset://${FakeProject.id(index)}`;

describe('PackageContentsFinder', () => {
  it('takes a folder with what is below it, and nothing of a folder that starts alike', async () => {
    const project = new FakeProject({ 'Textures/Wood/a.png': '', 'Textures/Wood/old/b.png': '', 'Textures/Woods/c.png': '' });
    const contents = await project.find('Textures/Wood/');
    expect(paths(contents.files)).toEqual(['Textures/Wood/a.png', 'Textures/Wood/old/b.png']);
    expect(contents.needed).toEqual([]);
    expect(project.reads).toEqual([]);
  });

  it('follows references through prefabs and materials, also with escaped slashes and round in circles', async () => {
    const project = new FakeProject({
      'Prefabs/Tree.prefab': `{"material":"${uri(1)}","self":"${uri(0)}"}`,
      'Materials/Bark.mat': `{"map":"${uri(2).replace(/\//g, '\\/').toUpperCase().replace('ASSET', 'asset')}","tree":"${uri(0)}"}`,
      'Textures/bark.png': '',
      'Textures/other.png': '',
    });
    const contents = await project.find('Prefabs/');
    expect(paths(contents.files)).toEqual(['Prefabs/Tree.prefab']);
    expect(paths(contents.needed)).toEqual(['Materials/Bark.mat', 'Textures/bark.png']);
    expect(contents.broken).toEqual([]);
  });

  it('brings the scripts of a prefab, by the name in their metadata, and what they import', async () => {
    const project = new FakeProject({
      'Prefabs/Bat.prefab': '{"behaviours":[{"className":"BatBrain"},{"className":"SkyboxRenderer"}]}',
      'Scripts/enemies/bat.ts': `import { Wings } from '../core/wings';\nexport class Bat extends ScriptBehaviour { static metadata = { name: 'BatBrain', path: '' }; }`,
      'Scripts/core/wings.ts': `export * from "./index";`,
      'Scripts/core/index.ts': `import { Vector3 } from 'omega-game-engine';`,
      'Scripts/unused.ts': 'export class Unused extends ScriptBehaviour {}',
    });
    const contents = await project.find('Prefabs/');
    expect(paths(contents.needed)).toEqual(['Scripts/core/index.ts', 'Scripts/core/wings.ts', 'Scripts/enemies/bat.ts']);
  });

  it('keeps a graph and its compiled shader together, whichever is needed', async () => {
    const project = new FakeProject({ 'Materials/Sea.mat': `{"graph":"${uri(2)}"}`, 'Shaders/Sea.shadergraph': '{}', 'Shaders/Sea.shader.json': '{}' });
    expect(paths((await project.find('Materials/')).needed)).toEqual(['Shaders/Sea.shader.json', 'Shaders/Sea.shadergraph']);
    expect(paths((await project.find('Shaders/Sea.shadergraph')).files)).toEqual(['Shaders/Sea.shader.json', 'Shaders/Sea.shadergraph']);
  });

  it("leaves out the project's own files, and tells who needs them or files that are gone", async () => {
    const project = new FakeProject({
      'Scripts/main.ts': 'export class Game extends Engine {}',
      'Scripts/hud.ts': `import { Game } from './main';`,
      'Settings/Project.project': '{}',
      'Settings/Quality.quality': '{}',
      'Build/scripts.js': '',
      'Materials/Lost.mat': `{"map":"${uri(99)}"}`,
    });
    const contents = await project.find('Scripts/', 'Settings/', 'Build/', 'Materials/');
    expect(paths(contents.files)).toEqual(['Materials/Lost.mat', 'Scripts/hud.ts']);
    expect(paths(contents.leftOut)).toEqual(['Scripts/main.ts', 'Settings/Project.project', 'Settings/Quality.quality']);
    expect(paths(contents.broken)).toEqual(['Materials/Lost.mat', 'Scripts/hud.ts']);
  });
});
