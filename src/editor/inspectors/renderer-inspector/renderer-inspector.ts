import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { EntityBehaviour, MeshRendererBehaviour, SkinnedMeshRendererBehaviour } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { MaterialSettings } from '../material-settings/material-settings';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { ShaderInspector } from '../shader-inspector/shader-inspector';
import { DRAWING_SECTIONS, SHADOW_SECTIONS } from './renderer-fields';
import { RendererTarget } from './renderer-target';

const tr = scoped('editor.inspectors.renderer_inspector');

/** The inspector of what draws a mesh: its material, its shadows and, folded, how it is drawn. */
@Component({
  selector: 'editor-renderer-inspector',
  imports: [BehaviourPanel, InpectorTogglePanel, MaterialSettings, SettingSections, ShaderInspector],
  templateUrl: './renderer-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RendererInspector {
  protected readonly tr = tr;
  protected readonly shadows = SHADOW_SECTIONS;
  protected readonly drawing = DRAWING_SECTIONS;
  protected target!: RendererTarget;

  @Input({ required: true }) set renderer(renderer: MeshRendererBehaviour) {
    this.target = new RendererTarget(renderer);
  }
  get renderer(): MeshRendererBehaviour {
    return this.target.behaviour;
  }

  /** Whether a behaviour has its settings here. A script that extends one may have more, so it does not. */
  static shows(behaviour: EntityBehaviour): boolean {
    return behaviour.constructor === MeshRendererBehaviour || behaviour.constructor === SkinnedMeshRendererBehaviour;
  }

  protected get title(): string {
    return tr(this.renderer instanceof SkinnedMeshRendererBehaviour ? 'title.skinned' : 'title.mesh');
  }

  /** Its material is one of the engine's, and not a project's, which can have any setting. */
  protected get hasKnownMaterial(): boolean {
    const { shader } = this.renderer;
    return !!shader && MaterialSettings.shows(shader);
  }
}
