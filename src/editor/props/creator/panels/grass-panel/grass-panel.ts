import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { GrassRecipe } from '@editor/props/prop-types';
import { GRASS_PRESETS } from 'omega-game-engine';
import { tr } from '../../prop-creator.utils';
import { GrassPresets } from '@editor/props/generators/grass-presets';

type GrassNumber = 'blades' | 'segments' | 'spread' | 'lean' | 'droop' | 'bladeWidth' | 'heightVariation' | 'width' | 'tipShade' | 'tipAmount';
type GrassColor = 'color' | 'tipColor';

/** The grass generator's tuft shape and colours, with the engine's grass kinds as presets. */
@Component({
  selector: 'editor-prop-grass-panel',
  imports: [ColorFieldDirective, InpectorTogglePanel, RangeFillDirective],
  templateUrl: './grass-panel.html',
  styleUrl: '../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrassPanel {
  protected readonly tr = tr;
  protected readonly presets = GRASS_PRESETS.map((k) => k.name);
  readonly recipe = input.required<GrassRecipe>();
  readonly changed = output<Partial<GrassRecipe>>();

  protected setNumber(key: GrassNumber, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ [key]: v });
  }

  protected setColor(key: GrassColor, e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }

  protected applyPreset(e: Event): void {
    const select = e.target as HTMLSelectElement;
    const kind = GRASS_PRESETS[Number(select.value)];
    select.value = '';
    if (kind) this.changed.emit(GrassPresets.fromKind(kind));
  }

  protected presetLabel(name: string): string {
    return tr(`label.preset_${name.toLowerCase()}`);
  }

  protected percent(v: number): string {
    return `${Math.round(v * 100)}%`;
  }
}
