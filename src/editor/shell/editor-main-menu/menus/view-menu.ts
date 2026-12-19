import { inject, Injectable } from '@angular/core';
import { GizmoMode } from '@editor/viewport/gizmos/gizmo-mode.enum';
import { TransformSpace } from '@editor/viewport/scene-editor/transform-space.enum';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { GAME_ASPECTS } from '@editor/viewport/camera/game-view';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorService } from '@editor/core/editor.service';
import { scoped } from '../../../../i18n/i18n';
import { PanelsService } from '../panels.service';

const tr = scoped('editor.editor_main_menu');

/** How the scene is looked at, and what surrounds it. */
@Injectable({ providedIn: 'root' })
export class ViewMenu {
  private readonly editor = inject(EditorService);
  private readonly panels = inject(PanelsService);
  private readonly host = inject(EditorHostService);

  items(): MenuNode[] {
    const mode = this.editor.viewMode();
    return [
      { id: 'scene-view', label: tr('menu.scene_view'), checked: mode === 'scene', radio: true, run: () => this.editor.setViewMode('scene') },
      { id: 'ui-view', label: tr('menu.ui_view'), checked: mode === 'ui', radio: true, run: () => this.editor.setViewMode('ui') },
      { id: 'game-view', label: tr('menu.game_view'), checked: mode === 'game', radio: true, run: () => this.editor.setViewMode('game') },
      { id: 'view-2d', label: tr('menu.view_2d'), checked: this.editor.viewport2D(), separatorBefore: true, disabled: mode !== 'scene', run: () => this.editor.setViewport2D(!this.editor.viewport2D()) },
      { id: 'tool', label: tr('menu.tool'), icon: 'fa-arrows-up-down-left-right', disabled: mode !== 'scene', children: this.tools() },
      {
        id: 'aspect', label: tr('menu.game_shape'), icon: 'fa-tv',
        children: GAME_ASPECTS.map((a) => ({
          id: `aspect-${a.id}`, label: a.label, checked: a.id === this.editor.gameAspect(), radio: true, run: () => this.editor.setGameAspect(a.id),
        })),
      },
      ...this.panels.toggles(),
      {
        id: 'viewport-only', label: tr('menu.viewport_only'), shortcut: 'Shift+Space', separatorBefore: true,
        checked: !!this.host.host?.isFullScreen, run: () => this.host.host?.toggleFullscreen(),
      },
    ];
  }

  private tools(): MenuNode[] {
    const tool = this.editor.gizmoMode.value;
    const space = this.editor.transformSpace.value;
    const gizmo = (mode: GizmoMode, label: string, shortcut: string): MenuNode => ({
      id: `tool-${mode}`, label, shortcut, checked: tool === mode, radio: true, run: () => this.editor.setGizmoMode(mode),
    });
    const axes = (value: TransformSpace, label: string): MenuNode => ({
      id: `space-${value}`, label, shortcut: '4', checked: space === value, radio: true, run: () => this.editor.setTransformSpace(value),
    });
    return [
      gizmo(GizmoMode.Translate, tr('menu.tool_move'), '1'),
      gizmo(GizmoMode.Rotate, tr('menu.tool_rotate'), '2'),
      gizmo(GizmoMode.Scale, tr('menu.tool_scale'), '3'),
      { ...axes(TransformSpace.Local, tr('menu.axes_local')), separatorBefore: true },
      axes(TransformSpace.World, tr('menu.axes_world')),
    ];
  }
}
