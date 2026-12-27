import { ChangeDetectionStrategy, Component, Input, forwardRef, inject } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { EntityBehaviour, MeshRendererBehaviour, SkinnedMeshRendererBehaviour } from 'omega-game-engine';
import { INSPECTED_BEHAVIOUR } from '../behaviour-inspector/inspected-behaviour';
import { scoped } from '../../../i18n/i18n';
import { RendererMaterial } from '../renderer-material/renderer-material';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { DRAWING_SECTIONS, SHADOW_SECTIONS } from './renderer-fields';
import { MeshSlot } from '../mesh-slot/mesh-slot';
import { EditorService } from '@editor/core/editor.service';
import { RendererTarget } from './renderer-target';

const tr = scoped('editor.inspectors.renderer_inspector');

/** The inspector of what draws a mesh: its material, its shadows and, folded, how it is drawn. */
@Component({
  selector: 'editor-renderer-inspector',
  imports: [BehaviourPanel, InpectorTogglePanel, MeshSlot, RendererMaterial, SettingSections],
  // The material's file bar makes an instance for this renderer.
  providers: [{ provide: INSPECTED_BEHAVIOUR, useExisting: forwardRef(() => RendererInspector) }],
  templateUrl: './renderer-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RendererInspector {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  protected readonly shadows = SHADOW_SECTIONS;
  protected readonly drawing = DRAWING_SECTIONS;
  protected target!: RendererTarget;

  @Input({ required: true }) set renderer(renderer: MeshRendererBehaviour) {
    this.target = new RendererTarget(renderer);
  }
  get renderer(): MeshRendererBehaviour {
    return this.target.behaviour;
  }

  /** The renderer, for the inspectors nested here. */
  get behaviour(): MeshRendererBehaviour {
    return this.renderer;
  }

  /** A skinned mesh comes with its bones: it is not swapped for another mesh here. */
  protected get picksMesh(): boolean {
    return this.renderer.constructor === MeshRendererBehaviour;
  }

  /** It draws a mesh saved with it (a primitive's), not one of a model file. */
  protected get hasOwnMesh(): boolean {
    return !this.renderer.meshUri && !!this.renderer.mesh?.meshData;
  }

  /** Draws a mesh of a model file from now on. */
  protected async onMesh(uri: string): Promise<void> {
    try {
      await this.renderer.useMeshUri(uri);
      this.editor.onSceneUpdated.emit(this.editor.scene);
    } catch (error) {
      console.error(`[RendererInspector] Cannot draw ${uri}`, error);
    }
  }

  /** Whether a behaviour has its settings here. A script that extends one may have more, so it does not. */
  static shows(behaviour: EntityBehaviour): boolean {
    return behaviour.constructor === MeshRendererBehaviour || behaviour.constructor === SkinnedMeshRendererBehaviour;
  }

  protected get title(): string {
    return tr(this.renderer instanceof SkinnedMeshRendererBehaviour ? 'title.skinned' : 'title.mesh');
  }
}
