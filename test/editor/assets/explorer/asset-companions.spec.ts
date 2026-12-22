import { AssetCompanions } from 'src/editor/assets/explorer/asset-companions';

describe('AssetCompanions', () => {
  const file = (id: string, path: string) => {
    const at = path.lastIndexOf('/');
    return { id, name: path.slice(at + 1), folder: at < 0 ? '' : path.slice(0, at) };
  };

  it('names the engine file of each editor kind', () => {
    expect(AssetCompanions.nameFor('Lava.shadergraph')).toBe('Lava.shader.json');
    expect(AssetCompanions.nameFor('Oak.prop')).toBe('Oak.prop.bin');
    expect(AssetCompanions.nameFor('Valley.relief')).toBe('Valley.relief.bin');
    expect(AssetCompanions.nameFor('Level.scene')).toBeNull();
  });

  it('finds them only beside their editor file', () => {
    const files = [
      file('a', 'Shaders/Lava.shadergraph'),
      file('b', 'Shaders/Lava.shader.json'),
      file('c', 'Other/Lava.shader.json'),
      file('d', 'Props/Oak.prop'),
      file('e', 'Props/Oak.prop.bin'),
      file('f', 'Data/levels.json'),
    ];
    expect([...AssetCompanions.hidden(files)].sort()).toEqual(['b', 'e']);
    expect(AssetCompanions.of([files[0]!], files).map((f) => f.id)).toEqual(['b']);
  });

  it('shows an engine file whose editor file is gone', () => {
    expect(AssetCompanions.hidden([file('b', 'Shaders/Lava.shader.json')]).size).toBe(0);
  });
});
