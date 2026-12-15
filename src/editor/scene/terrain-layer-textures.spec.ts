import { BuiltinTextures } from 'omega-game-engine';
import { needsEditorTextureLoader } from './terrain-layer-textures';

/**
 * @description Tests the logic for determining if a given texture URI requires editor synchronization.
 * This suite verifies that project asset URIs and built-in texture URIs are correctly identified
 * as needing editor loading, while unknown or external URIs are correctly ignored.
 */
describe('terrain-layer-textures', () => {
  /**
   * @description Tests the function needsEditorTextureLoader against various URI formats.
   * @returns {void}
   */
  it('identifies project asset URIs and built-in texture URIs for editor syncing', () => {
    expect(needsEditorTextureLoader('asset://1234-5678')).toBeTrue();
    expect(needsEditorTextureLoader(BuiltinTextures.white)).toBeTrue();
    expect(needsEditorTextureLoader('builtin://unknown')).toBeFalse();
    expect(needsEditorTextureLoader('https://example.com/tex.png')).toBeFalse();
    expect(needsEditorTextureLoader(undefined)).toBeFalse();
    expect(needsEditorTextureLoader('')).toBeFalse();
  });
});