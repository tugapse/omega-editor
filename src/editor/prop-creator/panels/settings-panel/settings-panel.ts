import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';
import { MAX_LEVELS, MAX_VARIANTS } from '@editor/scene/props/bake/bake';
import { PropCollisionKind, PropDocument } from '@editor/scene/props/prop-types';
import { ImageFile } from '../../prop-files.service';
import { tr } from '../../prop-creator.utils';

/** Settings every prop has: variants, seed, albedo, collision, levels of detail, shadows. */
@Component({
  selector: 'editor-prop-settings-panel',
  imports: [InpectorTogglePanel, RangeFillDirective],
  templateUrl: './settings-panel.html',
  styleUrl: '../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPanel {
  protected readonly tr = tr;
  protected readonly maxVariants = MAX_VARIANTS;
  protected readonly maxLevels = MAX_LEVELS;
  protected readonly collisions: PropCollisionKind[] = ['none', 'trunk', 'sphere'];

  readonly prop = input.required<PropDocument>();
  readonly images = input<ImageFile[]>([]);
  readonly changed = output<Partial<PropDocument>>();
  readonly randomize = output<void>();

  /** Generated shapes have variants and a seed; models are their own variants. */
  protected generated(): boolean {
    return this.prop().generator !== 'model';
  }

  protected value(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }

  protected setVariants(e: Event): void {
    const v = this.value(e);
    if (Number.isFinite(v)) this.changed.emit({ variants: v });
  }

  protected setSeed(e: Event): void {
    const v = Math.round(this.value(e));
    if (Number.isFinite(v) && v >= 0) this.changed.emit({ seed: v });
  }

  protected setAlbedo(e: Event): void {
    const ref = (e.target as HTMLSelectElement).value;
    this.changed.emit({ material: { albedo: ref ? { source: 'png', asset: ref } : { source: 'generated' } } });
  }

  protected albedoRef(): string {
    const a = this.prop().material.albedo;
    return a.source === 'png' ? a.asset : '';
  }

  /** A provided PNG that is no longer in the project still shows as chosen. */
  protected missingImage(): boolean {
    const ref = this.albedoRef();
    return !!ref && !this.images().some((i) => i.ref === ref);
  }

  protected setCollision(e: Event): void {
    const kind = (e.target as HTMLSelectElement).value as PropCollisionKind;
    this.changed.emit({ collision: { ...this.prop().collision, kind } });
  }

  protected setMinSize(e: Event): void {
    const v = this.value(e);
    if (Number.isFinite(v) && v >= 0) this.changed.emit({ collision: { ...this.prop().collision, minSize: v } });
  }

  protected setLevels(e: Event): void {
    const levels = this.value(e);
    if (!Number.isFinite(levels)) return;
    const distances = [...this.prop().lod.distances];
    while (distances.length < levels - 1) distances.push((distances[distances.length - 1] ?? 20) * 2);
    this.changed.emit({ lod: { levels, distances: distances.slice(0, levels - 1) } });
  }

  protected setDistance(i: number, e: Event): void {
    const v = this.value(e);
    if (!Number.isFinite(v) || v <= 0) return;
    const distances = [...this.prop().lod.distances];
    distances[i] = v;
    this.changed.emit({ lod: { ...this.prop().lod, distances } });
  }

  protected setShadows(e: Event): void {
    this.changed.emit({ shadows: (e.target as HTMLInputElement).checked });
  }

  protected collisionLabel(kind: PropCollisionKind): string {
    return tr(`label.collision_${kind}`);
  }
}
