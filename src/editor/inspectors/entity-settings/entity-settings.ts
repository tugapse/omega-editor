import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { SceneEntity } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { SettingSection } from '../settings/setting-fields';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { EntitySections } from './entity-sections';
import { EntityTarget } from './entity-target';

const tr = scoped('editor.inspectors.entity_settings');

/** The settings of a camera, a light or the scene; nothing for other entities. */
@Component({
  selector: 'editor-entity-settings',
  imports: [SettingSections],
  templateUrl: './entity-settings.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class EntitySettings {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  protected target!: EntityTarget;
  protected sections: readonly SettingSection[] = [];

  @Input({ required: true }) set entity(entity: SceneEntity) {
    this.target = new EntityTarget(entity, () => this.editor.requestCanvasResize());
    this.sections = EntitySections.of(entity);
  }
}
