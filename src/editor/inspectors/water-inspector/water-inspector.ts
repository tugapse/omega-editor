import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { WaterBehaviour } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { WATER_SECTIONS } from './water-fields';
import { WaterTarget } from './water-target';

const tr = scoped('editor.inspectors.water_inspector');

/** The inspector of a sheet of water: its waves, its colours, its foam and how it takes the light. */
@Component({
  selector: 'editor-water-inspector',
  imports: [BehaviourPanel, SettingSections],
  templateUrl: './water-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class WaterInspector {
  protected readonly tr = tr;
  protected readonly sections = WATER_SECTIONS;
  protected target!: WaterTarget;

  @Input({ required: true }) set water(water: WaterBehaviour) {
    this.target = new WaterTarget(water);
  }
}
