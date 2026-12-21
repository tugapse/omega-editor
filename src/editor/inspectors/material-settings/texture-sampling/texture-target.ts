import { Texture, TextureFilterMode } from 'omega-game-engine';
import { SettingsTarget } from '../../settings/settings-target';

/** How a texture is read: one filter and one way to repeat, for both directions. */
export class TextureTarget extends SettingsTarget {
  constructor(readonly texture: Texture) {
    super(() => texture);
  }

  override set(at: string, value: number | boolean | string): void {
    const { texture } = this;
    if (at === 'minFilter') {
      texture.minFilter = Number(value);
      // Seen up close there is no smaller copy to read: WebGL takes only these two.
      texture.magFilter = TextureTarget.isPixelated(texture.minFilter) ? TextureFilterMode.NEAREST : TextureFilterMode.LINEAR;
    } else if (at === 'wrapS') {
      texture.wrapS = texture.wrapT = Number(value);
    }
    texture.setTextureParameters();
  }

  private static isPixelated(filter: TextureFilterMode): boolean {
    return [TextureFilterMode.NEAREST, TextureFilterMode.NEAREST_MIPMAP_NEAREST, TextureFilterMode.NEAREST_MIPMAP_LINEAR].includes(filter);
  }
}
