import { inject, Injectable } from '@angular/core';
import { ClassMetadata, ClassType, EntityBehaviour, ObjectInstanciator, SceneEntity } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { ScriptRegistryService } from '@editor/core/script-registry.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { scoped } from '../../../i18n/i18n';
import { ProjectSettingsService } from '@editor/project/project-settings.service';
import { RendererDefaults } from './renderer-defaults';
import { SpriteDefaults } from './sprite-defaults';

const tr = scoped('editor.scene_tree');

/** Registered names that are not offered: base classes, and the parts the terrain's inspector adds. */
const HIDDEN = new Set([
  'EntityBehaviour',
  'RenderBehaviour',
  'TerrainVegetationBehaviour',
  'TerrainGrassBehaviour',
  'TerrainPebblesBehaviour',
  'TerrainOutcropsBehaviour',
  'TerrainErosionBehaviour',
]);

/** The behaviours an entity can be given, and adding them: the inspector's menu and the Scene Tree's. */
@Injectable({ providedIn: 'root' })
export class BehaviourCreatorService {
  private readonly editor = inject(EditorService);
  private readonly scripts = inject(ScriptRegistryService);
  private readonly history = inject(SceneHistoryService);
  private readonly projectSettings = inject(ProjectSettingsService);

  /** Every behaviour that can be added now, the project's included. */
  kinds(): ClassMetadata[] {
    return ObjectInstanciator.getMetadata([ClassType.EntityBehaviour, ClassType.RenderBehaviour]).filter(
      (b) => !HIDDEN.has(b.name) && !this.scripts.isGone(b.name),
    );
  }

  /**
   * Adds a new behaviour to each entity. It can be undone.
   * @param entities The entities.
   * @param kind The behaviour's metadata.
   */
  add(entities: readonly SceneEntity[], kind: ClassMetadata): void {
    const uuids = entities.map((e) => e.uuid);
    let added = this.addTo(entities, kind);
    if (!added.length) return;
    this.history.record({
      label: tr('label.history_add_behaviour', { name: kind.name }),
      undo: () => this.remove(uuids, added),
      redo: () => void (added = this.addTo(this.find(uuids), kind)),
    });
  }

  private addTo(entities: readonly SceneEntity[], kind: ClassMetadata): string[] {
    const added: string[] = [];
    for (const entity of entities) {
      const behaviour = ObjectInstanciator.instanciateObjectFromJsonData<EntityBehaviour>(kind.name, [this.editor.gl]);
      if (!behaviour) continue;
      RendererDefaults.prepare(behaviour, this.editor.gl);
      SpriteDefaults.prepare(behaviour, this.projectSettings.settings());
      entity.addBehaviour(behaviour);
      added.push(behaviour.uuid);
    }
    this.editor.onSceneUpdated.emit(this.editor.scene);
    return added;
  }

  private remove(entities: string[], behaviours: string[]): void {
    for (const entity of this.find(entities))
      for (const behaviour of entity.behaviours.filter((b) => behaviours.includes(b.uuid)))
        entity.removeBehaviour(behaviour);
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  /** Found again by id: undoing other steps builds entities anew. */
  private find(uuids: string[]): SceneEntity[] {
    return this.editor.scene.objects.filter((e) => uuids.includes(e.uuid));
  }
}
