import { ChangeDetectionStrategy, Component, Input, signal } from '@angular/core';
import { BuiltinTextures, Texture, TextureFilterMode, TextureWrapMode } from 'omega-game-engine';
import { MISSING_TEXTURE_URI } from '@editor/assets/texture-refs';
import { scoped } from '../../../../i18n/i18n';
import { choice, SettingSection } from '../../settings/setting-fields';
import { SettingSections } from '../../settings/setting-sections/setting-sections';
import { TextureTarget } from './texture-target';

const tr = scoped('editor.inspectors.texture_sampling');

const SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      choice('filter', 'minFilter', [
        [TextureFilterMode.LINEAR_MIPMAP_LINEAR, 'smooth_mipmaps'], [TextureFilterMode.LINEAR_MIPMAP_NEAREST, 'smooth_nearest_mipmap'], [TextureFilterMode.LINEAR, 'smooth'],
        [TextureFilterMode.NEAREST_MIPMAP_LINEAR, 'pixelated_mipmaps'], [TextureFilterMode.NEAREST_MIPMAP_NEAREST, 'pixelated_nearest_mipmap'], [TextureFilterMode.NEAREST, 'pixelated'],
      ], { hint: 'info.filter' }),
      choice('wrap', 'wrapS', [[TextureWrapMode.REPEAT, 'repeat'], [TextureWrapMode.MIRRORED_REPEAT, 'mirrored'], [TextureWrapMode.CLAMP_TO_EDGE, 'clamp']], { hint: 'info.wrap' }),
    ],
  },
];
/** Single colours: there is nothing to filter or repeat. */
const PLAIN: readonly string[] = [BuiltinTextures.white, BuiltinTextures.black, BuiltinTextures.normal, MISSING_TEXTURE_URI];

/** How the texture of a slot is filtered and repeated, folded under the slot. */
@Component({
  selector: 'editor-texture-sampling',
  imports: [SettingSections],
  templateUrl: './texture-sampling.html',
  styleUrl: './texture-sampling.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TextureSampling {
  protected readonly tr = tr;
  protected readonly sections = SECTIONS;
  protected readonly isOpen = signal(false);
  protected target: TextureTarget | null = null;

  @Input({ required: true }) set texture(texture: Texture | null) {
    this.target = texture && !PLAIN.includes(texture.textureUri ?? '') ? new TextureTarget(texture) : null;
  }

  protected toggle(): void {
    this.isOpen.update((open) => !open);
  }
}
