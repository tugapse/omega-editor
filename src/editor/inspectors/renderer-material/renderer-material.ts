import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MaterialAssetBar } from '@editor/materials/asset-bar/material-asset-bar';
import { GraphMaterial, MeshRendererBehaviour, RenderLayer } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { MaterialInspector } from '../material-inspector/material-inspector';
import { MaterialSettings } from '../material-settings/material-settings';
import { ShaderInspector } from '../shader-inspector/shader-inspector';

const tr = scoped('editor.inspectors.renderer_material');

/** The material of what draws a mesh: its file, and its settings or those of its shader graph. */
@Component({
  selector: 'editor-renderer-material',
  imports: [MaterialAssetBar, MaterialInspector, MaterialSettings, ShaderInspector],
  templateUrl: './renderer-material.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RendererMaterial {
  protected readonly tr = tr;
  @Input({ required: true }) renderer!: MeshRendererBehaviour;

  /** The shader's settings shown here already, not again in the shader's inspector. */
  protected readonly shownAbove = ['material'];

  /** Its material is one of the engine's, and not a project's, which can have any setting. */
  protected get hasKnownMaterial(): boolean {
    const { shader } = this.renderer;
    return !!shader && MaterialSettings.shows(shader);
  }

  /** Its graph reads what is drawn behind it, which only transparent objects get. */
  protected get graphNeedsTransparent(): boolean {
    return !!this.graphMaterial?.graph?.readsScene && this.renderer.renderLayer !== RenderLayer.TRANSPARENT;
  }

  /** Its material is a shader graph's: the graph's values, above the shader. */
  protected get graphMaterial(): GraphMaterial | null {
    const material = this.renderer.shader?.material;
    return material instanceof GraphMaterial ? material : null;
  }
}
