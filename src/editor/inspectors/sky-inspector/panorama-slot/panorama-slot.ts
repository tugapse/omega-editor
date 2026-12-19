import { ChangeDetectionStrategy, Component, computed, HostListener, inject, input, output, signal } from '@angular/core';
import { AssetDrag } from '@editor/assets/explorer/asset-drag';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { OMEGA_ASSET_DRAG_TYPE, TextureRefs } from '@editor/assets/texture-refs';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspectors.panorama_slot');

/** A field that holds a picture of the whole sky: click to pick an .hdr or an image of the project, or drop it from the Asset Explorer. Emits its URI; empty for none. */
@Component({
  selector: 'editor-panorama-slot',
  templateUrl: './panorama-slot.html',
  styleUrl: '../../audio-slot/audio-slot.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanoramaSlot {
  protected readonly tr = tr;
  private readonly explorer = inject(AssetsExplorerService);

  readonly uri = input('');
  readonly picked = output<string>();

  readonly isOpen = signal(false);
  readonly isDragOver = signal(false);
  readonly search = signal('');

  readonly name = computed(() => {
    const uri = this.uri(), id = uri && TextureRefs.assetId(uri);
    if (!id) return uri || tr('label.none');
    return this.explorer.files().find((f) => f.id === id)?.name ?? tr('error.missing_file');
  });
  readonly choices = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.explorer.files().filter((f) => PanoramaSlot.isPicture(f) && (!query || f.path.toLowerCase().includes(query))).sort((a, b) => a.name.localeCompare(b.name));
  });

  static isPicture(file: { name: string; type?: string }): boolean {
    return /\.(hdr|png|jpe?g|webp)$/i.test(file.name);
  }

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
    if (PanoramaSlot.isPicture(asset)) this.choose(asset.id);
    else this.explorer.notify(tr('error.not_picture', { name: asset.name }), 'error');
  }
}
