import { ASSET_KINDS, AssetKinds } from 'src/editor/assets/explorer/asset-kinds';
import { AssetTypes } from 'src/editor/assets/explorer/asset-types';
import { AssetPaths } from 'src/editor/assets/explorer/asset-paths';

describe('asset kinds', () => {
  it('gives each extension to one kind only', () => {
    const seen = new Map<string, string>();
    for (const kind of ASSET_KINDS) {
      for (const ext of kind.extensions) {
        expect(seen.get(ext)).withContext(ext).toBeUndefined();
        seen.set(ext, kind.type);
        expect(ext).toBe(ext.toLowerCase());
      }
    }
  });

  it('falls back to raw for unknown types and extensions', () => {
    expect(AssetKinds.ofType('nope').type).toBe('raw');
    expect(AssetKinds.ofExtension('xyz').type).toBe('raw');
    expect(AssetTypes.ofName('notes')).toBe('raw');
  });

  it('knows relief recipes as editor-only documents in Terrain/', () => {
    const relief = AssetKinds.ofExtension('relief');
    expect(relief.type).toBe('relief');
    expect(relief.editorOnly).toBeTrue();
    expect(relief.document?.id).toBe('omega.relief');
    expect(relief.open).toBe('terrain');
    expect(AssetTypes.ofName('Valley.relief')).toBe('relief');
    expect(AssetPaths.uploadFolder('', 'Valley.relief')).toBe('Terrain');
    expect(AssetTypes.icon('relief')).toBe('fa-mountain');
  });

  it('knows props as editor-only documents in Props/, opened in the Prop Creator', () => {
    const prop = AssetKinds.ofExtension('prop');
    expect(prop.type).toBe('prop');
    expect(prop.editorOnly).toBeTrue();
    expect(prop.document?.id).toBe('omega.prop');
    expect(prop.open).toBe('prop');
    expect(AssetPaths.uploadFolder('', 'Boulder.prop')).toBe('Props');
    // The baked file is what the game reads: not an editor document.
    expect(AssetTypes.ofName('Boulder.prop.bin')).toBe('raw');
  });

  it('uploads audio to the Audio folder (not a translated name)', () => {
    expect(AssetPaths.uploadFolder('', 'jump.wav')).toBe('Audio');
  });
});
