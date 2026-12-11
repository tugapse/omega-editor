import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { TerrainBehaviour } from 'omega-game-engine';
import { TerrainCavesTab } from './components/caves-tab/terrain-caves-tab';
import { TerrainChunksTab } from './components/chunks-tab/terrain-chunks-tab';
import { TerrainLayersTab } from './components/layers-tab/terrain-layers-tab';
import { TerrainPlantsTab } from './components/plants-tab/terrain-plants-tab';
import { TerrainSculptPaintTab } from './components/sculpt-paint-tab/terrain-sculpt-paint-tab';
import { TerrainInspectorStateService } from './terrain-inspector.state';
import { TerrainTab, tr } from './terrain-inspector.utils';

/**
 * The terrain's inspector shell: owns the tab bar and component-scoped state service,
 * delegating each domain to its dedicated tab component.
 */
@Component({
  selector: 'editor-terrain-inspector',
  imports: [
    InpectorTogglePanel,
    TerrainSculptPaintTab,
    TerrainLayersTab,
    TerrainPlantsTab,
    TerrainCavesTab,
    TerrainChunksTab,
  ],
  providers: [TerrainInspectorStateService],
  templateUrl: './terrain-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './terrain-inspector.scss',
})
export class TerrainInspector implements OnInit, OnDestroy {
  protected readonly tr = tr;

  @Input() terrain!: TerrainBehaviour;

  readonly tabs: { id: TerrainTab; labelKey: string }[] = [
    { id: 'sculpt', labelKey: 'button.sculpt' },
    { id: 'paint', labelKey: 'button.paint' },
    { id: 'layers', labelKey: 'button.layers' },
    { id: 'plants', labelKey: 'button.plants' },
    { id: 'caves', labelKey: 'button.caves' },
    { id: 'chunks', labelKey: 'button.chunks' },
  ];

  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.state.init(this.terrain, () => this.cdr.detectChanges());
  }

  ngOnDestroy(): void {
    this.state.destroy();
  }
}
