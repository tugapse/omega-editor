import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, input, output, viewChild } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { FOLIAGE_PRESETS } from '@editor/props/generators/tree/foliage-presets';
import { Foliage, LEAF_FORMS, LEAF_LAYOUTS } from '@editor/props/prop-types';
import { tr } from '../../../../prop-creator.utils';

/** The settings that are numbers. */
type FoliageNumber = { [K in keyof Foliage]: Foliage[K] extends number ? K : never }[keyof Foliage];

interface FoliageSlider {
  key: FoliageNumber;
  min: number;
  max: number;
  step: number;
  format: 'percent' | 'degrees' | 'count';
  /** Means something only where leaves hang on a twig. */
  twigOnly?: boolean;
}

const SLIDERS: readonly FoliageSlider[] = [
  { key: 'count', min: 1, max: 160, step: 1, format: 'count' },
  { key: 'length', min: 0.04, max: 0.9, step: 0.01, format: 'percent' },
  { key: 'width', min: 0.3, max: 2.5, step: 0.05, format: 'percent' },
  { key: 'spread', min: 0, max: 1, step: 0.01, format: 'percent', twigOnly: true },
  { key: 'lift', min: -90, max: 90, step: 1, format: 'degrees', twigOnly: true },
  { key: 'teeth', min: 0, max: 1, step: 0.01, format: 'percent' },
  { key: 'veins', min: 0, max: 1, step: 0.01, format: 'percent' },
  { key: 'variation', min: 0, max: 1, step: 0.01, format: 'percent' },
  { key: 'twig', min: 0, max: 1, step: 0.01, format: 'percent', twigOnly: true },
];

/** The leaves drawn in a tree's generated texture, with a sample of them. */
@Component({
  selector: 'editor-prop-foliage-panel',
  imports: [InpectorTogglePanel, RangeFillDirective],
  templateUrl: './foliage-panel.html',
  styleUrls: ['../../../panels.scss', './foliage-panel.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoliagePanel {
  protected readonly tr = tr;
  protected readonly presets = FOLIAGE_PRESETS;
  protected readonly forms = LEAF_FORMS;
  protected readonly layouts = LEAF_LAYOUTS;
  readonly foliage = input.required<Foliage>();
  /** The leaves are cards: always drawn, hanging on a twig. */
  readonly cards = input(false);
  /** The prop's texture; its right half is the leaves. */
  readonly texture = input<ImageData | null>(null);
  /** The leaves come from a project image: these settings do not show. */
  readonly given = input(false);
  readonly changed = output<Foliage>();

  protected readonly drawn = computed(() => this.cards() || this.foliage().onClumps);
  protected readonly sliders = computed(() => SLIDERS.filter((s) => this.cards() || !s.twigOnly));
  private readonly sample = viewChild<ElementRef<HTMLCanvasElement>>('sample');

  constructor() {
    effect(() => {
      const canvas = this.sample()?.nativeElement, texture = this.texture();
      if (!canvas || !texture) return;
      const side = texture.width / 2;
      canvas.width = side;
      canvas.height = texture.height;
      canvas.getContext('2d')!.putImageData(texture, -side, 0);
    });
  }

  protected shown(s: FoliageSlider): string {
    const v = this.foliage()[s.key];
    return s.format === 'percent' ? `${Math.round(v * 100)}%` : s.format === 'degrees' ? `${v}°` : String(v);
  }

  protected setNumber(key: FoliageNumber, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.patch({ [key]: v });
  }

  protected setChoice(key: 'form' | 'layout', e: Event): void {
    this.patch({ [key]: (e.target as HTMLSelectElement).value });
  }

  protected setOnClumps(e: Event): void {
    this.patch({ onClumps: (e.target as HTMLInputElement).checked });
  }

  protected applyPreset(e: Event): void {
    const select = e.target as HTMLSelectElement;
    const preset = this.presets[Number(select.value)];
    const chosen = select.value !== '';
    select.value = '';
    if (chosen && preset) this.patch(preset.foliage);
  }

  protected name(group: 'preset' | 'form' | 'layout' | 'slider', id: string): string {
    return tr(`label.foliage_${group}_${id}`);
  }

  private patch(change: Partial<Foliage>): void {
    this.changed.emit({ ...this.foliage(), ...change });
  }
}
