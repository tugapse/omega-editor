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

/**
 * @description Component responsible for displaying the Inspector panel, supporting both
 * docked and floating window modes.
 * @component
 */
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

  /** The entity whose properties are being inspected. */
  @Input() targetEntity!: SceneEntity;
  /** Determines if the inspector should be a movable, resizable floating window (true) or docked (false). */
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

  /**
   * @description Lifecycle hook called after component initialization.
   * If the inspector is set to float, it is brought to the front layer.
   */
  ngOnInit() {
    // Undocking puts the Inspector in front of the open windows.
    if (this.floating) this.bringToFront();
  }

  /**
   * @description Gets the Z-index layer for this inspector window.
   * @returns {number | undefined} The Z-index associated with the INSPECTOR_LAYER.
   */
  get zIndex(): number | undefined {
    return this.windowService.layerZIndex(INSPECTOR_LAYER);
  }

  /**
   * @description Raises the inspector layer to the front of other open windows.
   */
  bringToFront() {
    this.windowService.raiseLayer(INSPECTOR_LAYER);
  }

  /**
   * @description Lifecycle hook called before the component is destroyed.
   * Stops scene watching and removes the layer if the inspector was floating.
   */
  ngOnDestroy() {
    this.stopWatching();
    if (this.floating) this.windowService.removeLayer(INSPECTOR_LAYER);
  }

  /**
   * @description Toggles the floating state of the inspector.
   * Updates editor settings and requests a canvas resize after a short delay.
   */
  toggleFloating() {
    const workspace = this.editorSettings.settings.workspace;
    workspace.inspectorFloating = !workspace.inspectorFloating;
    // Docking back needs the right panel, even if it was hidden.
    if (!workspace.inspectorFloating) workspace.showRightpanel = true;
    this.editorSettings.saveSettings();
    setTimeout(() => this.editorService.requestCanvasResize(), 30);
  }
}