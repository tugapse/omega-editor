import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { PlantChannel, PlantPaintMode } from 'omega-game-engine';
import { plantChannelName, tr } from '../../../terrain-inspector.utils';
import { BrushChangeEvent, TerrainBrushControls } from '../terrain-brush-controls/terrain-brush-controls';
import { TerrainUndoBar } from '../terrain-undo-bar/terrain-undo-bar';

/** Reusable paint/erase/restore + auto-fill brush panel for plant and ground-detail channels. */
@Component({
  selector: 'editor-terrain-plant-brush',
  imports: [TerrainBrushControls, TerrainUndoBar],
  templateUrl: './terrain-plant-brush.html',
  styleUrl: './terrain-plant-brush.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerrainPlantBrush {
  protected readonly tr = tr;

  @Input() channel!: PlantChannel;
  @Input() autoFill = false;
  @Input() active = false;
  @Input() activeMode: PlantPaintMode = 'draw';
  @Input() brushRadius = 10;
  @Input() brushStrength = 0.5;
  @Input() brushHardness = 0.35;
  @Input() canUndo = false;
  @Input() canRedo = false;
  @Input() hasPainted = false;

  @Output() toggleAutoFill = new EventEmitter<void>();
  @Output() selectMode = new EventEmitter<PlantPaintMode>();
  @Output() brushChange = new EventEmitter<BrushChangeEvent>();
  @Output() undo = new EventEmitter<void>();
  @Output() redo = new EventEmitter<void>();
  @Output() clear = new EventEmitter<void>();

  readonly plantModes: { id: PlantPaintMode; label: string; icon: string; hint: string }[] = [
    { id: 'draw', label: tr('plant.draw'), icon: '✎', hint: tr('plant.draw_hint') },
    { id: 'erase', label: tr('plant.erase'), icon: '⌫', hint: tr('plant.erase_hint') },
    { id: 'restore', label: tr('plant.restore'), icon: '↺', hint: tr('plant.restore_hint') },
  ];

  get channelLabel(): string {
    return plantChannelName(this.channel);
  }
}
