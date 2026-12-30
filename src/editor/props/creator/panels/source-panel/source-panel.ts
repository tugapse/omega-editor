import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { PropGenerators } from '@editor/props/generators/prop-generators';
import { GeneratorId, PropCategory } from '@editor/props/prop-types';
import { tr } from '../../prop-creator.utils';

/** Where the prop's shape comes from: one of the generators its category can use. */
@Component({
  selector: 'editor-prop-source-panel',
  imports: [InpectorTogglePanel],
  templateUrl: './source-panel.html',
  styleUrl: '../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourcePanel {
  protected readonly tr = tr;
  readonly category = input.required<PropCategory>();
  readonly generator = input.required<GeneratorId>();
  /** Starts closed. */
  readonly collapsed = input(false);
  readonly changed = output<GeneratorId>();

  protected readonly options = computed(() => PropGenerators.for(this.category()));

  protected pick(e: Event): void {
    this.changed.emit((e.target as HTMLSelectElement).value as GeneratorId);
  }

  protected label(id: GeneratorId): string {
    return tr(`label.generator_${id}`);
  }
}
