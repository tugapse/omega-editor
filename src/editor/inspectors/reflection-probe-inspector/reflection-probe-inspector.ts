import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { EngineQuality, ProbeUpdate, ReflectionProbe, ReflectionQuality } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { PROBE_EVERY, PROBE_NUMBERS, PROBE_SIZES, PROBE_UPDATES, ProbeFields, ProbeNumber } from './probe-fields';

const tr = scoped('editor.inspectors.reflection_probe_inspector');

/** The inspector of a reflection probe: when it photographs the scene, and what it gives to what is in its box. */
@Component({
  selector: 'editor-reflection-probe-inspector',
  imports: [InpectorTogglePanel, Icon, RangeFillDirective],
  templateUrl: './reflection-probe-inspector.html',
  styleUrl: './reflection-probe-inspector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ReflectionProbeInspector {
  protected readonly tr = tr;
  protected readonly numbers = PROBE_NUMBERS;
  protected readonly every = PROBE_EVERY;
  protected readonly updates = PROBE_UPDATES;
  protected readonly sizes = PROBE_SIZES;
  protected readonly fields = ProbeFields;
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);

  @Input({ required: true }) probe!: ReflectionProbe;

  /** Whether it keeps renewing, every so many frames. */
  get renews(): boolean {
    return this.probe.updateMode === ProbeUpdate.Frames;
  }

  /** Whether the quality in use leaves probes out. */
  get off(): boolean {
    return EngineQuality.reflections < ReflectionQuality.Probes;
  }

  setNumber(field: ProbeNumber, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(value)) this.probe[field.key].value = value;
  }

  setUpdate(event: Event): void {
    this.probe.updateMode = Number((event.target as HTMLSelectElement).value);
  }

  setSize(event: Event): void {
    this.probe.resolution = Number((event.target as HTMLSelectElement).value);
  }

  remove(): void {
    this.confirmation
      .confirm({
        title: tr('button.remove'),
        message: tr('question.remove'),
        confirmText: tr('button.remove'),
        cancelText: tr('button.cancel'),
      })
      .subscribe((ok) => {
        if (!ok) return;
        this.probe.parent?.removeBehaviour(this.probe);
        this.editor.onSceneUpdated.emit(this.editor.scene);
      });
  }
}
