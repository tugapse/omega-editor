import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { TextureChoice } from '@editor/scene/texture-refs';
import { PartTextures, PropMaterial, TEXTURE_SIZES, WHOLE_PART } from '@editor/scene/props/prop-types';
import { TexturePart } from '@editor/scene/props/textures/texture-parts';
import { tr } from '../../prop-creator.utils';
import { TextureComposer } from '@editor/scene/props/textures/compose';

/** One image over the whole prop, offered for models (and for props that already had one). */
const WHOLE: TexturePart = { id: WHOLE_PART, rect: [0, 0, 1, 1], upright: false, repeat: 'none', defaultRepeat: 1, holes: true };
const NEW_PART: PartTextures = { strength: 1, flipGreen: false };

/**
 * The images of a prop's parts (bark, leaves, stone, a model's materials…):
 * an albedo and a normal map each; parts without one keep the generated texture.
 */
@Component({
  selector: 'editor-prop-textures-panel',
  imports: [InpectorTogglePanel, RangeFillDirective, TextureSlot],
  templateUrl: './textures-panel.html',
  styleUrls: ['../panels.scss', './textures-panel.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TexturesPanel {
  protected readonly tr = tr;
  protected readonly sizes = TEXTURE_SIZES;
  readonly material = input.required<PropMaterial>();
  readonly parts = input.required<TexturePart[]>();
  /** The shape comes from model files: they have textures of their own. */
  readonly fromModel = input(false);
  readonly changed = output<PropMaterial>();

  protected readonly rows = computed<TexturePart[]>(() => {
    const whole = !!this.material().parts[WHOLE_PART]?.albedo;
    if (whole) return [WHOLE];
    // A model used twice has its materials twice, with the same images.
    const parts = [...new Map(this.parts().map((p) => [p.id, p])).values()];
    return this.fromModel() && parts.length ? [...parts, WHOLE] : parts;
  });
  protected readonly anyImage = computed(() => Object.keys(this.material().parts).length > 0);

  protected set(part: TexturePart): PartTextures | undefined {
    return this.material().parts[part.id];
  }

  protected name(part: TexturePart): string {
    return part.label ?? tr(`label.part_${part.id}`);
  }

  protected repeat(part: TexturePart): number {
    return TextureComposer.repeat(part, this.set(part));
  }

  protected setImage(part: TexturePart, which: 'albedo' | 'normal', choice: TextureChoice | null): void {
    const { [which]: _, ...rest } = this.set(part) ?? NEW_PART;
    this.put(part, choice ? { ...rest, [which]: choice.uri } : rest);
  }

  protected setNumber(part: TexturePart, key: 'strength' | 'repeat', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.put(part, { ...(this.set(part) ?? NEW_PART), [key]: v });
  }

  protected setFlip(part: TexturePart, e: Event): void {
    this.put(part, { ...(this.set(part) ?? NEW_PART), flipGreen: (e.target as HTMLInputElement).checked });
  }

  protected setSize(e: Event): void {
    this.changed.emit({ ...this.material(), size: Number((e.target as HTMLSelectElement).value) });
  }

  /** Stores a part's images, or forgets the part when it has none left. */
  private put(part: TexturePart, value: PartTextures): void {
    const { [part.id]: _, ...others } = this.material().parts;
    const keep = !!value.albedo || (!!value.normal && part.id !== WHOLE_PART);
    this.changed.emit({ ...this.material(), parts: keep ? { ...others, [part.id]: value } : others });
  }
}
