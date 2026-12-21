import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { WaterVolumeBehaviour } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { WATER_VOLUME_SECTIONS } from './water-fields';

const tr = scoped('editor.inspectors.water_inspector');

/** The inspector of a water volume: the water under a surface a shader graph draws. */
@Component({
  selector: 'editor-water-volume-inspector',
  imports: [BehaviourPanel, SettingSections],
  templateUrl: './water-volume-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class WaterVolumeInspector {
  protected readonly tr = tr;
  protected readonly sections = WATER_VOLUME_SECTIONS;
  protected target!: BehaviourTarget<WaterVolumeBehaviour>;

  @Input({ required: true }) set volume(volume: WaterVolumeBehaviour) {
    this.target = new BehaviourTarget(volume);
  }
}
