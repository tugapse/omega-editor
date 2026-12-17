import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { PlantChannel, PlantPaintMode } from 'omega-game-engine';
import { tr, TerrainLabels } from '../../../terrain-inspector.utils';
import { BrushChangeEvent, TerrainBrushControls } from '../terrain-brush-controls/terrain-brush-controls';
import { TerrainUndoBar } from '../terrain-undo-bar/terrain-undo-bar';

/**
 * Reusable paint/erase/restore + auto-fill brush panel for plant and ground-detail channels.
 * @component
 */
@Component({
  selector: 'editor-terrain-plant-brush',
  imports: [TerrainBrushControls, TerrainUndoBar],
  templateUrl: './terrain-plant-brush.html',
  styleUrl: './terrain-plant-brush.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerrainPlantBrush {
  /**
   * @private
   * @readonly
   * @type {typeof tr}
   */
  protected readonly tr = tr;

  /**
   * The channel this brush operates on.
   * @param {PlantChannel} channel - The plant channel identifier.
   */
  @Input() channel!: PlantChannel;
  /**
   * Whether the auto-fill feature is enabled.
   * @param {boolean} autoFill - Flag to enable/disable auto-fill.
   */
  @Input() autoFill = false;
  /**
   * Whether the brush is currently active.
   * @param {boolean} active - Flag indicating if the brush is active.
   */
  @Input() active = false;
  /**
   * The current painting mode of the brush.
   * @param {PlantPaintMode} activeMode - The current mode ('draw', 'erase', or 'restore').
   */
  @Input() activeMode: PlantPaintMode = 'draw';
  /**
   * The radius of the brush application.
   * @param {number} brushRadius - The radius of the brush.
   */
  @Input() brushRadius = 10;
  /**
   * The strength or intensity of the brush application.
   * @param {number} brushStrength - The strength of the brush.
   */
  @Input() brushStrength = 0.5;
  /**
   * The hardness factor of the brush application.
   * @param {number} brushHardness - The hardness of the brush.
   */
  @Input() brushHardness = 0.35;
  /**
   * Whether the undo functionality is available.
   * @param {boolean} canUndo - Flag indicating if undo is possible.
   */
  @Input() canUndo = false;
  /**
   * Whether the redo functionality is available.
   * @param {boolean} canRedo - Flag indicating if redo is possible.
   */
  @Input() canRedo = false;
  /**
   * Whether any painting action has been performed.
   * @param {boolean} hasPainted - Flag indicating if the brush has painted anything.
   */
  @Input() hasPainted = false;

  /**
   * Emitted when the auto-fill state is toggled.
   * @event toggleAutoFill
   */
  @Output() toggleAutoFill = new EventEmitter<void>();
  /**
   * Emitted when the brush mode is selected.
   * @event selectMode
   */
  @Output() selectMode = new EventEmitter<PlantPaintMode>();
  /**
   * Emitted when the brush parameters change.
   * @event brushChange
   */
  @Output() brushChange = new EventEmitter<BrushChangeEvent>();
  /**
   * Emitted when the undo action is requested.
   * @event undo
   */
  @Output() undo = new EventEmitter<void>();
  /**
   * Emitted when the redo action is requested.
   * @event redo
   */
  @Output() redo = new EventEmitter<void>();
  /**
   * Emitted when the brush is cleared.
   * @event clear
   */
  @Output() clear = new EventEmitter<void>();

  /**
   * Defines the available plant painting modes for the brush.
   * @readonly
   * @type {Array<{id: PlantPaintMode, label: string, icon: string, hint: string}>}
   */
  readonly plantModes: { id: PlantPaintMode; label: string; icon: string; hint: string }[] = [
    { id: 'draw', label: tr('plant.draw'), icon: '✎', hint: tr('plant.draw_hint') },
    { id: 'erase', label: tr('plant.erase'), icon: '⌫', hint: tr('plant.erase_hint') },
    { id: 'restore', label: tr('plant.restore'), icon: '↺', hint: tr('plant.restore_hint') },
  ];

  /**
   * Gets the human-readable label for the current plant channel.
   * @returns {string} The label of the channel.
   */
  get channelLabel(): string {
    return TerrainLabels.plantChannel(this.channel);
  }
}