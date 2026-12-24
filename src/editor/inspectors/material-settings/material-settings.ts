import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { TextureChoice } from '@editor/assets/texture-refs';
import { ColorMaterial, LitMaterial, LitShader, Shader, Texture, UnlitMaterial, UnlitShader } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { MaterialTextures } from '../material-inspector/material-textures';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { SettingsTarget } from '../settings/settings-target';
import { TextureSlot } from '../texture-slot/texture-slot';
import { COLOR_SECTIONS, CUTOUT_SECTIONS, MATERIAL_TEXTURES, SURFACE_SECTIONS, TextureField } from './material-fields';
import { TextureSampling } from './texture-sampling/texture-sampling';

const tr = scoped('editor.inspectors.material_settings');

/** The settings of the engine's materials: colour, textures and how the surface takes the light. */
@Component({
  selector: 'editor-material-settings',
  imports: [SettingSections, TextureSlot, TextureSampling],
  templateUrl: './material-settings.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MaterialSettings {
  protected readonly tr = tr;
  protected readonly colors = COLOR_SECTIONS;
  protected readonly cutout = CUTOUT_SECTIONS;
  protected readonly surface = SURFACE_SECTIONS;
  private readonly editor = inject(EditorService);
  private _material!: ColorMaterial;
  protected target!: SettingsTarget;
  protected textures: readonly TextureField[] = [];

  @Input({ required: true }) set material(material: ColorMaterial) {
    this._material = material;
    this.target = new SettingsTarget(() => material);
    this.textures = MATERIAL_TEXTURES.filter((t) => t.key === 'mainTex' ? material instanceof UnlitMaterial : material instanceof LitMaterial);
  }

  /** Whether a shader and its material are the engine's: a project's can have any setting. */
  static shows(shader: Shader): boolean {
    const material = shader.material?.constructor;
    return (shader.constructor === LitShader && material === LitMaterial) || (shader.constructor === UnlitShader && material === UnlitMaterial);
  }

  protected textureOf(field: TextureField): Texture | null {
    return MaterialTextures.of(this._material, field.key);
  }

  protected async setTexture(field: TextureField, choice: TextureChoice | null): Promise<void> {
    try {
      await MaterialTextures.set(this.editor.gl, this._material, field.key, choice);
      this.editor.onSceneUpdated.emit(this.editor.scene);
    } catch (error) {
      console.error(`[MaterialSettings] Could not load texture ${choice?.uri}`, error);
    }
  }
}
