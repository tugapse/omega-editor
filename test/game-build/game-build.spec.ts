import { unzipSync, strFromU8 } from 'fflate';
import { DEFAULT_BUILD_SETTINGS, BuildSettingsFile } from 'src/game-build/build-settings-file';
import { BuildAsset, GameAssets } from 'src/game-build/game-assets';
import { GameZip, GamePackager } from 'src/game-build/game-packager';
import { AssetClosure } from 'src/game-build/asset-closure';
import { AssetRefs } from 'src/game-build/asset-refs';
import { GameFormat } from 'src/game-build/game-format';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const uri = (n: number) => `asset://${id(n)}`;

function asset(n: number, path: string, extra: Partial<BuildAsset> = {}): BuildAsset {
  return {
    id: id(n), virtualPath: path, filename: path.slice(path.lastIndexOf('/') + 1),
    assetType: path.endsWith('.scene') ? 'scene' : 'raw', sha256: `${n}`.repeat(64).slice(0, 64), sizeBytes: 1, ...extra,
  };
}

describe('game build', () => {
  describe('references', () => {
    it('finds each id once: plain, with a part, in a cubemap list, with escaped slashes', () => {
      const text = `"${uri(1)}" "${uri(2)}#mesh/0" "${uri(3)}|${uri(1)}" "asset:\\/\\/${id(4)}" asset://nope`;
      expect(AssetRefs.of(text)).toEqual([id(1), id(2), id(3), id(4)]);
    });

    it('drops what only the editor reads', () => {
      expect(AssetRefs.stripEditorData(JSON.stringify({ editorView: { a: 1 }, objects: [] }, null, 2))).toBe('{"objects":[]}');
      expect(AssetRefs.stripEditorData(JSON.stringify({ type: 'Prefab', source: { model: uri(1) }, root: 'r' }))).toBe('{"type":"Prefab","root":"r"}');
      // Elsewhere "source" may be anything.
      expect(AssetRefs.stripEditorData('{"source":1}')).toBe('{"source":1}');
      expect(AssetRefs.stripEditorData('not json')).toBe('not json');
    });
  });

  describe('files of the game', () => {
    const files = [
      asset(1, '/Scenes/A.scene'), asset(2, 'Prefabs/P.prefab'), asset(3, 'Models/m.fbx'), asset(4, 'Textures/t.png'),
      asset(5, 'Textures/unused.png'), asset(6, 'Props/oak.prop'), asset(7, 'Props/oak.prop.bin'), asset(8, 'Audio/x.mp3'),
      asset(9, 'Textures/gone.png', { missing: true }),
    ];
    const texts: Record<string, string> = {
      [id(1)]: JSON.stringify({ objects: [{ prefabUri: uri(2) }, { a: uri(7), b: uri(6), c: uri(9), d: uri(99) }], editorView: uri(5) }),
      [id(2)]: JSON.stringify({ type: 'Prefab', source: { model: uri(5) }, mesh: `${uri(3)}#mesh/0`, again: uri(2) }),
    };
    const read = async (a: BuildAsset) => texts[a.id];

    it('follow the references, leave out the rest, and report what is gone', async () => {
      const found = await AssetClosure.collect([id(1)], `load("${uri(8)}")`, files, read);
      expect(found.assets.map((a) => a.id).sort()).toEqual([1, 2, 3, 7, 8].map(id));
      expect(found.missing).toEqual([{ id: id(9), usedBy: '/Scenes/A.scene' }, { id: id(99), usedBy: '/Scenes/A.scene' }]);
      expect(found.texts.get(id(1))).not.toContain('editorView');
    });

    it('take the files always included', async () => {
      const found = await AssetClosure.collect([id(1), id(4)], null, files, read);
      expect(found.assets.map((a) => a.id)).toContain(id(4));
    });
  });

  it('knows a scene without a camera', () => {
    expect(AssetClosure.hasCamera('{"objects":[{"className":"Camera"}]}')).toBeTrue();
    expect(AssetClosure.hasCamera('{"objects":[{"className":"Camera","active":false},{"className":"Light"}]}')).toBeFalse();
    expect(AssetClosure.hasCamera('{}')).toBeFalse();
  });

  it('names scenes by their file, and by their path when two have the same name', () => {
    const scenes = [asset(1, '/Scenes/Menu.scene'), asset(2, '/Scenes/W1/Intro.scene'), asset(3, 'Scenes/W2/Intro.scene')];
    expect(GameAssets.scenes(scenes).map((s) => s.name)).toEqual(['Menu', 'W1/Intro', 'W2/Intro']);
  });

  it('keeps the choices as asset:// uris and survives a broken file', () => {
    const settings = { excludedScenes: [id(1)], include: [id(2)], background: '#102030' };
    const text = BuildSettingsFile.write(settings);
    expect(text).toContain(uri(1));
    expect(BuildSettingsFile.read(text)).toEqual(settings);
    expect(BuildSettingsFile.read('{')).toEqual(DEFAULT_BUILD_SETTINGS);
    expect(BuildSettingsFile.read('{"background":"red","include":[3,"x"]}')).toEqual(DEFAULT_BUILD_SETTINGS);
  });

  it('packs a game the player can read', async () => {
    const files = [asset(1, 'Scenes/A.scene'), asset(2, 'T/a.png'), { ...asset(3, 'T/copy.png'), sha256: asset(2, '').sha256 }];
    const quality = { profiles: [{ name: 'Low', overrides: { renderScale: 0.5 } }], desktop: null, mobile: 'Low' };
    const manifest = GamePackager.manifest(
      { name: 'A <b>', gameVersion: '1.0.0', build: 'x', background: '#000000', startScene: id(1), scenes: [{ id: id(1), name: 'A' }], scripts: null, quality },
      files,
    );
    const zip = new GameZip();
    for (const f of files) zip.add(`game/${GamePackager.assetFile(f)}`, f.assetType === 'scene' ? '{"objects":[]}' : new Uint8Array([1, 2, 3]));
    const entries = unzipSync(new Uint8Array(await (await zip.finish(manifest)).arrayBuffer()));

    // The two equal pictures are one file.
    expect(Object.keys(entries).length).toBe(3);
    const read = GameFormat.parseManifest(JSON.parse(strFromU8(entries['game/game.json'])));
    expect(read.assets[id(2)]).toBe(read.assets[id(3)]);
    expect(read.quality).toEqual(quality);
    expect(strFromU8(entries[`game/${read.assets[id(1)]}`])).toBe('{"objects":[]}');
    expect(Array.from(entries[`game/${read.assets[id(2)]}`])).toEqual([1, 2, 3]);
    expect(GamePackager.page('<title>%TITLE%</title>%BUILD%', manifest)).toBe('<title>A &lt;b&gt;</title>x');
  });

  it('refuses a game it cannot run', () => {
    expect(() => GameFormat.parseManifest({})).toThrowError(/not an Omega game/);
    expect(() => GameFormat.parseManifest({ format: 'omega-game', version: 99, scenes: [], assets: {} })).toThrowError(/newer player/);
    expect(GameFormat.assetId(`${uri(1)}#image/2`)).toBe(id(1));
    expect(GameFormat.assetId('builtin://white')).toBeNull();
  });
});
