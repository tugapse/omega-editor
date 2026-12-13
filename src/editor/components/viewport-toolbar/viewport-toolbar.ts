import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { GizmoMode } from '@editor/behaviours/scene-editor/gizmo-mode.enum';
import { TransformSpace } from '@editor/behaviours/scene-editor/transform-space.enum';
import { GAME_ASPECTS, GameAspectId, ViewMode } from '@editor/scene/game-view';
import { EditorService } from '@editor/services/editor.service';
import { EditorSettingsService } from '@editor/services/editor.settings';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.viewport_toolbar');

/**
 * The viewport's tools, in the editor's top bar: Scene | Game, the gizmo
 * modes and space in the Scene view, the screen shape and stats in the Game view.
 */
@Component({
  selector: 'editor-viewport-toolbar',
  imports: [Icon],
  templateUrl: './viewport-toolbar.html',
  styleUrl: './viewport-toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewportToolbar {
  protected readonly tr = tr;

  private readonly editorService = inject(EditorService);
  private readonly settings = inject(EditorSettingsService);

  readonly GizmoMode = GizmoMode;
  readonly aspects = GAME_ASPECTS;
  readonly viewMode = this.editorService.viewMode;
  readonly aspect = this.editorService.gameAspect;
  readonly gizmoMode = toSignal(this.editorService.gizmoMode, { initialValue: GizmoMode.Translate });
  /** The Scene view's 2D mode: only the editor camera changes. */
  readonly is2D = this.editorService.viewport2D;
  readonly transformSpace = toSignal(this.editorService.transformSpace, { initialValue: TransformSpace.Local });

  get statsVisible(): boolean {
    return !!this.settings.settings.viewport.isEngineStatsVisible;
  }

  setViewMode(mode: ViewMode): void {
    this.editorService.setViewMode(mode);
  }

  setGizmoMode(mode: GizmoMode): void {
    this.editorService.setGizmoMode(mode);
  }

  toggleTransformSpace(): void {
    this.editorService.setTransformSpace(
      this.transformSpace() === TransformSpace.World ? TransformSpace.Local : TransformSpace.World,
    );
  }

  toggle2D(): void {
    this.editorService.setViewport2D(!this.is2D());
  }

  setAspect(id: GameAspectId): void {
    this.editorService.setGameAspect(id);
  }

  toggleStats(): void {
    this.settings.settings.viewport.isEngineStatsVisible = !this.statsVisible;
    this.settings.saveSettings();
  }
}
