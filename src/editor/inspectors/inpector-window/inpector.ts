import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy, OnDestroy, OnInit, ElementRef, inject } from '@angular/core';
import { SceneDirtyService } from '@editor/services/scene-dirty.service';
import { MovableDirective } from '@editor/directives/moveable.directive';
import { EditorService } from '@editor/services/editor.service';
import { EditorSettingsService } from '@editor/services/editor.settings';
import { WindowService } from '@editor/services/window.service';
import { SceneEntity } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { InspectorHeader } from '../../components/inspector-components/inspector-header/inspector-header';
import { EntityInspector } from '../entity-inspector/entity-inspector';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.inpector_window.inpector');

/** Where a floating Inspector opens: against the right edge, below the top bar. */
const FLOAT_WIDTH = 340;
const FLOAT_MARGIN = 16;
const FLOAT_TOP = 56;
/** The floating Inspector's place in the WindowService stacking order. */
export const INSPECTOR_LAYER = 'floating-inspector';

@Component({
  selector: 'editor-inpector',
  templateUrl: './inpector.html',
  styleUrl: './inpector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, InspectorHeader, Icon, EntityInspector, MovableDirective],
  host: { '[class.floating-host]': 'floating' },
})
export class EditorInpector implements OnInit, OnDestroy {
  protected readonly tr = tr;

  @Input() targetEntity!: SceneEntity;
  /** Docked in the right panel (false) or a movable, resizable window (true). */
  @Input() floating = false;

  readonly floatX = Math.max(0, window.innerWidth - FLOAT_WIDTH - FLOAT_MARGIN);
  readonly floatY = FLOAT_TOP;

  constructor(
    private editorService: EditorService,
    private editorSettings: EditorSettingsService,
    private windowService: WindowService,
  ) {}

  /** Fields edited in the Inspector are unsaved changes to the scene. */
  private readonly stopWatching = inject(SceneDirtyService).watchInspector(inject(ElementRef).nativeElement);

  ngOnInit() {
    // Undocking puts the Inspector in front of the open windows.
    if (this.floating) this.bringToFront();
  }

  get zIndex(): number | undefined {
    return this.windowService.layerZIndex(INSPECTOR_LAYER);
  }

  bringToFront() {
    this.windowService.raiseLayer(INSPECTOR_LAYER);
  }

  ngOnDestroy() {
    this.stopWatching();
    if (this.floating) this.windowService.removeLayer(INSPECTOR_LAYER);
  }

  toggleFloating() {
    const workspace = this.editorSettings.settings.workspace;
    workspace.inspectorFloating = !workspace.inspectorFloating;
    // Docking back needs the right panel, even if it was hidden.
    if (!workspace.inspectorFloating) workspace.showRightpanel = true;
    this.editorSettings.saveSettings();
    setTimeout(() => this.editorService.requestCanvasResize(), 30);
  }
}
