import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TerrainTool } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import { InspectorSubsection } from '@editor/components/inspector-components/inspector-subsection/inspector-subsection';
import { StampShape } from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { TerrainErosionSection } from '../erosion-section/terrain-erosion-section';
import { TerrainHeightmapSection } from '../heightmap-section/terrain-heightmap-section';
import { TerrainReliefGenerator } from '../relief-generator/terrain-relief-generator';
import { BrushChangeEvent, TerrainBrushControls } from '../shared/terrain-brush-controls/terrain-brush-controls';
import { TerrainUndoBar } from '../shared/terrain-undo-bar/terrain-undo-bar';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Sculpt and Paint tabs: tool palette, layer swatches, brush controls, undo/bake, and Sculpt sub-sections. */
@Component({
  selector: 'editor-terrain-sculpt-paint-tab',
  imports: [
    RangeFillDirective,
    InspectorSubsection,
    TerrainBrushControls,
    TerrainUndoBar,
    TerrainReliefGenerator,
    TerrainErosionSection,
    TerrainHeightmapSection,
  ],
  templateUrl: './terrain-sculpt-paint-tab.html',
  styleUrl: './terrain-sculpt-paint-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainSculptPaintTab {
  protected readonly tr = tr;

  readonly sculptTools: { id: TerrainTool; label: string; icon: string }[] = [
    { id: 'raise', label: tr('tool.raise'), icon: '▲' },
    { id: 'lower', label: tr('tool.lower'), icon: '▼' },
    { id: 'smooth', label: tr('tool.smooth'), icon: '≈' },
    { id: 'flatten', label: tr('tool.flatten'), icon: '▬' },
    { id: 'noise', label: tr('tool.noise'), icon: '⁂' },
    { id: 'ramp', label: tr('tool.ramp'), icon: '◢' },
    { id: 'terrace', label: tr('tool.terrace'), icon: '≣' },
    { id: 'stamp', label: tr('tool.stamp'), icon: '◉' },
    { id: 'erode', label: tr('tool.erode'), icon: '☂' },
  ];

  readonly stamps: { id: StampShape; label: string }[] = [
    { id: 'hill', label: tr('stamp.hill') },
    { id: 'crater', label: tr('stamp.crater') },
    { id: 'plateau', label: tr('stamp.plateau') },
    { id: 'volcano', label: tr('stamp.volcano') },
  ];

  constructor(protected readonly state: TerrainInspectorStateService) {}

  setStep(e: Event): void {
    this.state.step = Number((e.target as HTMLInputElement).value);
    this.state.publish();
  }

  setStamp(shape: StampShape): void {
    this.state.stampShape = shape;
    this.state.publish();
  }

  onBrushChange(e: BrushChangeEvent): void {
    this.state.setBrushValue(e.key, e.value);
  }

  pickLayer(i: number): void {
    this.state.layer = i;
    if (this.state.tool !== 'paint') this.state.tool = 'paint';
    this.state.publish();
  }

  bake(): void {
    this.state.terrain.bakeRules();
  }

  clearPainting(): void {
    this.state.terrain.clearPainting();
  }
}
