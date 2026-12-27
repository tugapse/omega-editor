import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { EditorService } from '@editor/core/editor.service';
import { EntityCreatorService, EntityGroup, EntityKind } from '@editor/scene/entities/entity-creator.service';
import { scoped } from '../../../../i18n/i18n';
import { ProjectSettingsService } from '@editor/project/project-settings.service';

const tr = scoped('editor.editor_main_menu');

/** Rows of the Scene Tree's own menu that are about an entity's place, its prefab or its camera. */
const FROM_TREE = /^(create-empty-child|move-to-root|camera-|group:)/;

/** The engine's lights under names for people; a project's own keep theirs. */
const LIGHTS: Record<string, { key: string; icon: string }> = {
  Light: { key: 'menu.light_ambient', icon: 'fa-circle-half-stroke' },
  DirectionalLight: { key: 'menu.light_directional', icon: 'fa-sun' },
  PointLight: { key: 'menu.light_point', icon: 'fa-lightbulb' },
  SpotLight: { key: 'menu.light_spot', icon: 'fa-traffic-light' },
};

/** What can be added to the scene, and what can be done with the selected entity. */
@Injectable({ providedIn: 'root' })
export class EntityMenu {
  private readonly creator = inject(EntityCreatorService);
  private readonly tree = inject(SceneTreeMenuService);
  private readonly editor = inject(EditorService);
  private readonly projectSettings = inject(ProjectSettingsService);

  items(): MenuNode[] {
    const kinds = this.creator.kinds();
    const add = (group: EntityGroup, icon: string) => kinds.filter((k) => k.group === group).map((k) => this.row(k, icon));
    const group = (id: string, label: string, icon: string, children: MenuNode[]): MenuNode[] =>
      children.length ? [{ id, label, icon, children }] : [];
    const twoD = group('add-2d', tr('menu.group_2d'), 'fa-shapes', add('2d', 'fa-shapes'));
    const is2D = this.projectSettings.is2D();
    return [
      ...add('empty', 'fa-object-group'),
      ...(is2D ? twoD : []),
      ...group('add-primitive', tr('menu.primitives'), 'fa-cube', add('primitive', 'fa-cube')),
      ...(is2D ? [] : twoD),
      ...group('add-light', tr('menu.lights'), 'fa-lightbulb', [...add('light', 'fa-lightbulb'), ...add('probe', 'fa-globe')]),
      ...group('add-effect', tr('menu.effects'), 'fa-wand-magic-sparkles', add('effect', 'fa-wand-magic-sparkles')),
      ...group('add-particles', tr('menu.particles'), 'fa-fire', kinds.filter((k) => k.group === 'particles').map((k) => this.row(k, k.icon ?? 'fa-fire'))),
      ...add('camera', 'fa-camera'),
      ...add('sound', 'fa-volume-high'),
      ...group('add-terrain', tr('menu.terrain'), 'fa-mountain', add('terrain', 'fa-mountain')),
      ...add('water', 'fa-water'),
      ...add('text', 'fa-font'),
      ...group('add-ui', tr('menu.ui'), 'fa-table-columns', kinds.filter((k) => k.group === 'ui').map((k) => this.row(k, k.icon ?? 'fa-square'))),
      ...group('add-other', tr('menu.project_entities'), 'fa-puzzle-piece', add('other', 'fa-puzzle-piece')),
      ...this.selection(),
    ];
  }

  private row(kind: EntityKind, icon: string): MenuNode {
    const light = kind.group === 'light' ? LIGHTS[kind.metadata.name] : undefined;
    const label = light ? tr(light.key) : kind.group === 'camera' ? tr('menu.camera') : kind.metadata.name;
    return { id: `add-${kind.metadata.name}`, label, icon: light?.icon ?? icon, run: () => this.creator.add(kind) };
  }

  private selection(): MenuNode[] {
    const entity = this.tree.primaryEntity();
    const shared = this.tree.buildForSelection().filter((n) => FROM_TREE.test(n.id));
    return [
      {
        id: 'focus', label: tr('menu.focus'), icon: 'fa-crosshairs', shortcut: 'F', separatorBefore: true,
        disabled: !entity || this.editor.viewMode() !== 'scene', run: () => this.editor.focusEntity(entity),
      },
      ...shared.map((n) => ({ ...n, separatorBefore: false })),
    ];
  }
}
