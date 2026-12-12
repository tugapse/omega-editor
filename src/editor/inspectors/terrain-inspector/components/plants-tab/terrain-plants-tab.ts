import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TerrainGrassSection } from './grass-section/terrain-grass-section';
import { TerrainOutcropsSection } from './outcrops-section/terrain-outcrops-section';
import { TerrainPebblesSection } from './pebbles-section/terrain-pebbles-section';
import { TerrainTreesSection } from './trees-section/terrain-trees-section';

/** Plants tab shell composing Trees, Grass, Stones/Pebbles, and Rock Outcrops sections. */
@Component({
  selector: 'editor-terrain-plants-tab',
  imports: [TerrainTreesSection, TerrainGrassSection, TerrainPebblesSection, TerrainOutcropsSection],
  templateUrl: './terrain-plants-tab.html',
  styleUrl: './terrain-plants-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainPlantsTab {}
