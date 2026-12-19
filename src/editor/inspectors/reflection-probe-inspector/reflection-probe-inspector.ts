import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { EngineQuality, ReflectionProbe, ReflectionQuality } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { PROBE_SECTIONS } from './probe-fields';

const tr = scoped('editor.inspectors.reflection_probe_inspector');

/** The inspector of a reflection probe: when it photographs the scene, and what it gives to what is in its box. */
@Component({
  selector: 'editor-reflection-probe-inspector',
  imports: [BehaviourPanel, SettingSections],
  templateUrl: './reflection-probe-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ReflectionProbeInspector {
  protected readonly tr = tr;
  protected readonly sections = PROBE_SECTIONS;
  protected target!: BehaviourTarget<ReflectionProbe>;

  @Input({ required: true }) set probe(probe: ReflectionProbe) {
    this.target = new BehaviourTarget(probe);
  }
  get probe(): ReflectionProbe {
    return this.target.behaviour;
  }

  /** Whether the quality in use leaves probes out. */
  get off(): boolean {
    return EngineQuality.reflections < ReflectionQuality.Probes;
  }
}
