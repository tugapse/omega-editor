import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { PanelFoldsService } from '@editor/inspectors/behaviour-panel/panel-folds.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { TerrainBehaviour } from 'omega-game-engine';
import { TerrainCavesTab } from './components/caves-tab/terrain-caves-tab';
import { TerrainChunksTab } from './components/chunks-tab/terrain-chunks-tab';
import { TerrainLayersTab } from './components/layers-tab/terrain-layers-tab';
import { TerrainPlantsTab } from './components/plants-tab/terrain-plants-tab';
import { TerrainSculptPaintTab } from './components/sculpt-paint-tab/terrain-sculpt-paint-tab';
import { TerrainInspectorStateService } from './terrain-inspector.state';
import { ReliefRecipeState } from './relief-recipe/relief-recipe.state';
import { TerrainTab, tr } from './terrain-labels';

/**
 * The terrain's inspector shell: owns the tab bar and component-scoped state service,
 * delegating each domain to its dedicated tab component.
 * @component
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
  providers: [TerrainInspectorStateService, ReliefRecipeState],
  templateUrl: './terrain-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './terrain-inspector.scss',
})
export class TerrainInspector implements OnInit, OnDestroy {
  /**
   * @protected
   * @readonly
   * @type {typeof tr}
   */
  protected readonly tr = tr;
  protected readonly folds = inject(PanelFoldsService);

  /**
   * @input terrain The terrain behaviour object being inspected.
   * @type {TerrainBehaviour}
   */
  @Input() terrain!: TerrainBehaviour;

  /**
   * @readonly
   * @type {{ id: TerrainTab; labelKey: string }[]}
   */
  readonly tabs: { id: TerrainTab; labelKey: string }[] = [
    { id: 'sculpt', labelKey: 'button.sculpt' },
    { id: 'paint', labelKey: 'button.paint' },
    { id: 'layers', labelKey: 'button.layers' },
    { id: 'plants', labelKey: 'button.plants' },
    { id: 'caves', labelKey: 'button.caves' },
    { id: 'chunks', labelKey: 'button.chunks' },
  ];

  /**
   * @param state The state service managing the inspector's state.
   * @param cdr The change detector reference for manual change detection.
   */
  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Lifecycle hook called after component initialization. Initializes the state service with the terrain data.
   * @override
   */
  ngOnInit(): void {
    this.state.init(this.terrain, () => this.cdr.detectChanges());
  }

  /**
   * Lifecycle hook called before component destruction. Cleans up the state service.
   * @override
   */
  ngOnDestroy(): void {
    this.state.destroy();
  }
}