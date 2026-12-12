import { inject, Injectable } from '@angular/core';
import { Camera, Scene, SceneEntity } from 'omega-game-engine';
import { ContextMenuRegistry, MenuNode } from '@editor/context-menu/context-menu.model';
import { EditorService } from '@editor/services/editor.service';
import { EntityClipboardService } from '@editor/services/entity-clipboard.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.scene_tree.menu');

/** What the Scene Tree's context menu opened on. */
export interface SceneTreeMenuContext {
  entity: SceneEntity;
  scene: Scene;
}

/**
 * The Scene Tree's context menu. Anything can add options for the entities it
 * cares about: `register({ id, path: 'Terrain/Rebuild', visible: ({ entity }) => ..., run })`.
 */
@Injectable({ providedIn: 'root' })
export class SceneTreeMenuService {
  readonly registry = new ContextMenuRegistry<SceneTreeMenuContext>();

  private readonly editorService = inject(EditorService);
  private readonly clipboard = inject(EntityClipboardService);

  constructor() {
    this.registerBuiltIns();
  }

  build(context: SceneTreeMenuContext): MenuNode[] {
    return this.registry.build(context);
  }

  private registerBuiltIns(): void {
    const r = this.registry;
    r.register({
      id: 'copy',
      path: tr('label.copy'),
      icon: 'fa-copy',
      order: 10,
      run: ({ entity }) => this.clipboard.copy(entity),
    });
    r.register({
      id: 'cut',
      path: tr('label.cut'),
      icon: 'fa-scissors',
      order: 15,
      run: ({ entity }) => this.clipboard.cut(entity),
    });
    r.register({
      id: 'paste-as-child',
      path: tr('label.paste_as_child'),
      icon: 'fa-paste',
      order: 20,
      enabled: () => this.clipboard.hasEntity(),
      run: ({ entity }) => void this.clipboard.paste(entity),
    });
    r.setGroupIcon(tr('label.camera'), 'fa-camera');
    r.register({
      id: 'camera-align-with-view',
      path: `${tr('label.camera')}/${tr('label.align_with_view')}`,
      icon: 'fa-crosshairs',
      order: 50,
      separatorBefore: true,
      visible: ({ entity }) => entity instanceof Camera,
      run: ({ entity }) => this.editorService.alignWithView(entity),
    });
  }
}
