import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, input, signal, viewChild } from '@angular/core';
import { CUBEMAP_SIDES, CubemapFile, CubemapImages, CubemapSide } from 'omega-game-engine';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { CubemapFileRef, CubemapFilesService } from './cubemap-files.service';
import { CubemapSideTile } from './side/cubemap-side-tile';
import { sideName } from './side-names';
import { CubemapView } from './view/cubemap-view';
import { tr } from './cubemap.i18n';

type Status = 'loading' | 'ready' | 'saving' | 'failed';

/**
 * A cubemap file in a window: the cube unfolded, each side with its name, its
 * axis and its image, beside the cube seen from inside.
 */
@Component({
  selector: 'editor-cubemap-window',
  imports: [CubemapSideTile, CubemapView],
  templateUrl: './cubemap-window.html',
  styleUrl: './cubemap-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown)': 'onKey($event)', 'data-saves-itself': '' },
})
export class CubemapWindow implements OnInit, OnDestroy {
  protected readonly tr = tr;
  private readonly files = inject(CubemapFilesService);
  private readonly confirmation = inject(ConfirmationService);

  readonly projectId = input.required<string>();
  readonly file = input.required<CubemapFileRef>();

  protected readonly sides = CUBEMAP_SIDES.map((s) => s.id);
  protected readonly view = viewChild(CubemapView);
  protected readonly status = signal<Status>('loading');
  protected readonly failed = signal('');
  protected readonly images = signal<CubemapImages>({});
  /** Object URLs of the images, by URI. */
  private readonly urls = signal<ReadonlyMap<string, string>>(new Map());
  private readonly asked = new Set<string>();
  private readonly saved = signal('');
  private closed = false;

  protected readonly dirty = computed(() => this.status() !== 'loading' && CubemapFile.write(this.images()) !== this.saved());
  protected readonly pictures = computed(() => {
    const pictures: Partial<Record<CubemapSide, string>> = {};
    for (const [side, uri] of Object.entries(this.images())) pictures[side as CubemapSide] = this.urls().get(uri) ?? '';
    return pictures;
  });
  /** The names of the sides without an image. */
  protected readonly missing = computed(() => this.sides.filter((s) => !this.images()[s]).map(sideName).join(', '));

  /** Opens a cubemap, or brings its window to the front. */
  static open(windows: WindowService, projectId: string, file: CubemapFileRef): void {
    windows.openOnceWhere(
      { component: CubemapWindow, kind: 'cubemap', title: file.path.split('/').pop() ?? file.path, iconName: 'fa-dice-d6', footer: file.path, inputs: { projectId, file } },
      (w) => w.component === CubemapWindow && (w.inputs?.['file'] as CubemapFileRef | undefined)?.id === file.id,
    );
  }

  async ngOnInit(): Promise<void> {
    try {
      const images = await this.files.load(this.projectId(), this.file());
      this.images.set(images);
      this.saved.set(CubemapFile.write(images));
      Object.values(images).forEach((uri) => void this.show(uri));
      this.status.set('ready');
    } catch (error) {
      console.error('[CubemapWindow]', error);
      this.status.set('failed');
    }
  }

  ngOnDestroy(): void {
    this.closed = true;
    for (const url of this.urls().values()) URL.revokeObjectURL(url);
  }

  /** Whether the window may close; asks first when there are unsaved changes. */
  canClose(): boolean | Promise<boolean> {
    return !this.dirty() || this.confirmation.confirmDiscard(tr('question.discard_changes', { path: this.file().path }));
  }

  protected choose(side: CubemapSide, uri: string): void {
    this.images.update(({ [side]: _before, ...rest }) => (uri ? { ...rest, [side]: uri } : rest));
    if (uri) void this.show(uri);
    this.view()?.lookAt(side);
  }

  protected async save(): Promise<void> {
    if (this.status() !== 'ready') return;
    this.status.set('saving');
    this.failed.set('');
    const images = this.images();
    try {
      await this.files.save(this.projectId(), this.file(), images);
      this.saved.set(CubemapFile.write(images));
    } catch (error) {
      console.error('[CubemapWindow]', error);
      this.failed.set(tr('error.save_failed', { path: this.file().path }));
    }
    this.status.set('ready');
  }

  protected onKey(event: KeyboardEvent): void {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
    event.preventDefault();
    event.stopPropagation();
    void this.save();
  }

  private async show(uri: string): Promise<void> {
    if (this.asked.has(uri)) return;
    this.asked.add(uri);
    try {
      const url = URL.createObjectURL(await this.files.image(this.projectId(), uri));
      if (this.closed) URL.revokeObjectURL(url);
      else this.urls.update((urls) => new Map(urls).set(uri, url));
    } catch (error) {
      this.asked.delete(uri);
      console.error(`[CubemapWindow] Could not load ${uri}`, error);
    }
  }
}
