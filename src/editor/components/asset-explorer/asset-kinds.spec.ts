import { ASSET_KINDS, kindOfExtension, kindOfType } from './asset-kinds';
import { assetTypeOf, typeIcon, uploadFolder } from './asset-paths';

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
    expect(kindOfType('nope').type).toBe('raw');
    expect(kindOfExtension('xyz').type).toBe('raw');
    expect(assetTypeOf('notes')).toBe('raw');
  });

  it('knows relief recipes as editor-only documents in Terrain/', () => {
    const relief = kindOfExtension('relief');
    expect(relief.type).toBe('relief');
    expect(relief.editorOnly).toBeTrue();
    expect(relief.document?.id).toBe('omega.relief');
    expect(relief.open).toBe('terrain');
    expect(assetTypeOf('Valley.relief')).toBe('relief');
    expect(uploadFolder('', 'Valley.relief')).toBe('Terrain');
    expect(typeIcon('relief')).toBe('fa-mountain');
  });

  it('knows props as editor-only documents in Props/, opened in the Prop Creator', () => {
    const prop = kindOfExtension('prop');
    expect(prop.type).toBe('prop');
    expect(prop.editorOnly).toBeTrue();
    expect(prop.document?.id).toBe('omega.prop');
    expect(prop.open).toBe('prop');
    expect(uploadFolder('', 'Boulder.prop')).toBe('Props');
    // The baked file is what the game reads: not an editor document.
    expect(assetTypeOf('Boulder.prop.bin')).toBe('raw');
  });

  it('uploads audio to the Audio folder (not a translated name)', () => {
    expect(uploadFolder('', 'jump.wav')).toBe('Audio');
  });
});
