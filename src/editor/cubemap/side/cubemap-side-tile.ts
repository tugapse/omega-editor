import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { CubemapSide } from 'omega-game-engine';
import { AssetDrag } from '@editor/assets/explorer/asset-drag';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { OMEGA_ASSET_DRAG_TYPE, TextureRefs } from '@editor/assets/texture-refs';
import { AssetSlot } from '@editor/inspectors/asset-slot/asset-slot';
import { slotTakes } from '@editor/inspectors/asset-slot/asset-slot-kinds';
import { sideName } from '../side-names';
import { tr } from '../cubemap.i18n';

/** One side of a cubemap: its name and axis, its image, and the slot that chooses it. */
@Component({
  selector: 'editor-cubemap-side-tile',
  imports: [AssetSlot],
  templateUrl: './cubemap-side-tile.html',
  styleUrl: './cubemap-side-tile.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.over]': 'over()', '(dragover)': 'dragOver($event)', '(dragleave)': 'over.set(false)', '(drop)': 'drop($event)' },
})
export class CubemapSideTile {
  protected readonly tr = tr;
  private readonly explorer = inject(AssetsExplorerService);

  readonly side = input.required<CubemapSide>();
  readonly uri = input('');
  /** Where its image can be shown from. */
  readonly picture = input('');
  readonly picked = output<string>();
  /** Its name or image was pressed: the view turns to it. */
  readonly shown = output<void>();

  protected readonly name = computed(() => sideName(this.side()));
  protected readonly over = signal(false);
  /** The image shown is wider than high, or the other way around. */
  protected readonly stretched = signal(false);

  protected measure(image: HTMLImageElement): void {
    this.stretched.set(image.naturalWidth !== image.naturalHeight);
  }

  protected dragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) return;
    event.preventDefault();
    this.over.set(true);
  }

  protected drop(event: DragEvent): void {
    this.over.set(false);
    const asset = AssetDrag.asset(event);
    // The slot takes the drops on itself.
    if (!asset || event.defaultPrevented) return;
    event.preventDefault();
    if (slotTakes('image', asset)) this.picked.emit(TextureRefs.uri(asset.id));
    else this.explorer.notify(tr('error.not_image', { name: asset.name }), 'error');
  }
}
