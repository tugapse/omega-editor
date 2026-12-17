import { ChangeDetectionStrategy, Component, computed, HostListener, inject, input, output, signal } from '@angular/core';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { OMEGA_ASSET_DRAG_TYPE, TextureRefs } from '@editor/scene/texture-refs';
import { scoped } from '../../../i18n/i18n';
import { AssetDrag } from '@editor/components/asset-explorer/asset-drag';
import { AudioEntities } from '@editor/scene/audio-entity';

const tr = scoped('editor.inspectors.audio_slot');

/** A project's audio file. */
export interface AudioChoice {
  id: string;
  name: string;
}

/**
 * A field that holds an audio file of the project: click to pick one, or drop
 * one from the Asset Explorer. Emits the chosen file.
 */
@Component({
  selector: 'editor-audio-slot',
  templateUrl: './audio-slot.html',
  styleUrl: './audio-slot.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioSlot {
  protected readonly tr = tr;
  private readonly explorer = inject(AssetsExplorerService);

  /** The file's URI; empty for none. */
  readonly uri = input('');
  /** Text of the empty field. */
  readonly emptyLabel = input('');
  readonly picked = output<AudioChoice>();

  readonly isOpen = signal(false);
  readonly isDragOver = signal(false);
  readonly search = signal('');

  readonly name = computed(() => {
    const uri = this.uri();
    if (!uri) return this.emptyLabel() || tr('label.none');
    const id = TextureRefs.assetId(uri);
    if (!id) return uri.split('/').pop() || uri;
    return this.explorer.files().find((f) => f.id === id)?.name ?? tr('error.missing_file');
  });

  readonly choices = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.explorer
      .files()
      .filter((f) => AudioEntities.isAudioFile(f) && (!query || f.path.toLowerCase().includes(query)))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.search.set('');
    this.isOpen.update((open) => !open);
  }

  choose(choice: AudioChoice): void {
    this.isOpen.set(false);
    this.picked.emit({ id: choice.id, name: choice.name });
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
    if (AudioEntities.isAudioFile(asset)) this.choose(asset);
    else this.explorer.notify(tr('error.not_audio', { name: asset.name }), 'error');
  }
}
