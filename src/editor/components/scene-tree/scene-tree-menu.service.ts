import { inject, Injectable } from '@angular/core';
import { Camera, Scene, SceneEntity } from 'omega-game-engine';
import { ContextMenuRegistry, MenuNode } from '@editor/context-menu/context-menu.model';
import { EditorService } from '@editor/services/editor.service';
import { EntityClipboardService } from '@editor/services/entity-clipboard.service';
import { ToastService } from '@editor/services/toast.service';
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
  private readonly toast = inject(ToastService);

  constructor() {
    this.registerBuiltIns();
  }

  build(context: SceneTreeMenuContext): MenuNode[] {
    return this.registry.build(context);
  }

  // ---- Clipboard actions (the menu and the Ctrl+C / X / V shortcuts) ----

  copy(entity: SceneEntity | null | undefined): void {
    if (!entity) return this.toast.show(tr('status.select_to_copy'));
    this.clipboard.copy(entity);
    this.toast.show(tr('status.copied', { name: entity.name }));
  }

  cut(entity: SceneEntity | null | undefined): void {
    if (!entity) return this.toast.show(tr('status.select_to_cut'));
    this.clipboard.cut(entity);
    this.toast.show(tr('status.cut', { name: entity.name }));
  }

  /** Pastes under `parent`, or at the top of the scene without one. */
  async paste(parent: SceneEntity | null | undefined): Promise<void> {
    if (!this.clipboard.hasEntity()) return this.toast.show(tr('status.nothing_to_paste'));
    try {
      const root = await this.clipboard.paste(parent ?? null);
      if (!root) return;
      this.toast.show(
        parent
          ? tr('status.pasted_into', { name: root.name, parent: parent.name })
          : tr('status.pasted', { name: root.name }),
      );
    } catch (err) {
      console.error('[scene tree] Paste failed.', err);
      this.toast.show(tr('error.paste_failed'));
    }
  }

  async duplicate(entity: SceneEntity | null | undefined): Promise<void> {
    if (!entity) return this.toast.show(tr('status.select_to_duplicate'));
    try {
      const root = await this.clipboard.duplicate(entity);
      if (root) this.toast.show(tr('status.duplicated', { name: entity.name, copy: root.name }));
    } catch (err) {
      console.error('[scene tree] Duplicate failed.', err);
      this.toast.show(tr('error.duplicate_failed'));
    }
  }

  private registerBuiltIns(): void {
    const r = this.registry;
    r.register({
      id: 'copy',
      path: tr('label.copy'),
      icon: 'fa-copy',
      shortcut: 'Ctrl+C',
      order: 10,
      run: ({ entity }) => this.copy(entity),
    });
    r.register({
      id: 'cut',
      path: tr('label.cut'),
      icon: 'fa-scissors',
      shortcut: 'Ctrl+X',
      order: 15,
      run: ({ entity }) => this.cut(entity),
    });
    r.register({
      id: 'paste-as-child',
      path: tr('label.paste_as_child'),
      icon: 'fa-paste',
      shortcut: 'Ctrl+V',
      order: 20,
      enabled: () => this.clipboard.hasEntity(),
      run: ({ entity }) => this.paste(entity),
    });
    r.register({
      id: 'duplicate',
      path: tr('label.duplicate'),
      icon: 'fa-clone',
      shortcut: 'Ctrl+D',
      order: 30,
      run: ({ entity }) => this.duplicate(entity),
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
