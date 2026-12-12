import { needsEditorTextureLoader } from './terrain-layer-textures';

describe('terrain-layer-textures', () => {
  it('identifies project asset URIs and built-in texture URIs for editor syncing', () => {
    expect(needsEditorTextureLoader('asset://1234-5678')).toBeTrue();
    expect(needsEditorTextureLoader('builtin://checker')).toBeTrue();
    expect(needsEditorTextureLoader('https://example.com/tex.png')).toBeFalse();
    expect(needsEditorTextureLoader(undefined)).toBeFalse();
    expect(needsEditorTextureLoader('')).toBeFalse();
  });
});
