import { inject, Injectable } from '@angular/core';
import { ParticleSubEmitter, ParticleSystemBehaviour } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { ProjectSettingsService } from '@editor/project/project-settings.service';
import { EntityEditsService } from '@editor/scene/history/entity-edits.service';
import { scoped } from '../../../i18n/i18n';
import { EntityOpsService } from './entity-ops.service';
import { EntityTree } from './entity-tree';
import { ParticleEntities } from './particle-entities';
import { SUB_PRESETS } from './particle-presets';

const tr = scoped('editor.scene_tree');

/** The systems that make the particles another one asks for. */
@Injectable({ providedIn: 'root' })
export class SubEffectService {
  private readonly editor = inject(EditorService);
  private readonly edits = inject(EntityEditsService);
  private readonly ops = inject(EntityOpsService);
  private readonly projectSettings = inject(ProjectSettingsService);

  /** The names of the entities under a system that have one too, each once. */
  static names(system: ParticleSystemBehaviour): string[] {
    return [...new Set((system.parent?.descendants() ?? []).filter((e) => e.getBehaviour(ParticleSystemBehaviour)).map((e) => e.name))];
  }

  /** Makes a small burst under a system, for a row of its list to ask, and selects it. */
  async make(system: ParticleSystemBehaviour, row: ParticleSubEmitter): Promise<void> {
    const { scene } = this.editor, over = system.parent;
    if (!scene || !over) return;
    const name = EntityTree.uniqueName(over.descendants().map((e) => e.name), tr(`label.${SUB_PRESETS.burst.key}`));
    row.entity = name;
    // The row is a step of its own: after this, another entity is selected.
    this.editor.sceneEdited.emit();
    this.edits.flush();
    const entity = ParticleEntities.create(this.editor.gl, name, SUB_PRESETS.burst, this.projectSettings.is2D());
    entity.getBehaviour(ParticleSystemBehaviour)!.space = system.space;
    scene.addEntity(entity);
    entity.transform.setParent(over.transform);
    await this.ops.added(entity, tr('label.history_create', { name }));
  }
}
