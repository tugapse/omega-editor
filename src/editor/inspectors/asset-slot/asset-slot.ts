import { ChangeDetectionStrategy, Component, computed, HostListener, inject, input, output, signal } from '@angular/core';
import { AssetDrag } from '@editor/assets/explorer/asset-drag';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { OMEGA_ASSET_DRAG_TYPE, TextureRefs } from '@editor/assets/texture-refs';
import { scoped } from '../../../i18n/i18n';
import { ASSET_SLOT_KINDS, AssetSlotKind, slotTakes } from './asset-slot-kinds';

const tr = scoped('editor.inspectors.asset_slot');

/** A field that holds a file of the project: click to pick one of its kind, or drop it from the Asset Explorer. Emits its URI; empty for none. */
@Component({
  selector: 'editor-asset-slot',
  templateUrl: './asset-slot.html',
  styleUrl: '../audio-slot/audio-slot.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetSlot {
  protected readonly tr = tr;
  private readonly explorer = inject(AssetsExplorerService);

  readonly uri = input('');
  readonly accepts = input.required<AssetSlotKind>();
  /** What it shows without a file, when not "None". */
  readonly noneLabel = input('');
  readonly picked = output<string>();

  readonly isOpen = signal(false);
  readonly isDragOver = signal(false);
  readonly search = signal('');

  protected readonly kind = computed(() => ASSET_SLOT_KINDS[this.accepts()]);
  protected readonly none = computed(() => this.noneLabel() || tr('label.none'));
  readonly name = computed(() => {
    const uri = this.uri(), id = uri && TextureRefs.assetId(uri);
    if (!id) return uri || this.none();
    return this.explorer.files().find((f) => f.id === id)?.name ?? tr('error.missing_file');
  });
  readonly choices = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.explorer.files().filter((f) => slotTakes(this.accepts(), f) && (!query || f.path.toLowerCase().includes(query))).sort((a, b) => a.name.localeCompare(b.name));
  });

  toggle(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.search.set('');
    this.isOpen.update((open) => !open);
  }

  choose(id: string | null): void {
    this.isOpen.set(false);
    this.picked.emit(id ? TextureRefs.uri(id) : '');
  }

  @HostListener('document:click')
  close(): void {
    this.isOpen.set(false);
  }

  onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    this.isDragOver.set(true);
  }

  onDrop(event: DragEvent): void {
    this.isDragOver.set(false);
    const asset = AssetDrag.asset(event);
    if (!asset) return;
    event.preventDefault();
    event.stopPropagation();
    if (slotTakes(this.accepts(), asset)) this.choose(asset.id);
    else this.explorer.notify(tr(this.kind().wrongKey, { name: asset.name }), 'error');
  }
}
