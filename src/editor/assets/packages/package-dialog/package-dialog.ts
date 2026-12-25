import { ChangeDetectionStrategy, Component, computed, HostListener, inject, input, OnInit, output, signal } from '@angular/core';
import { PackageResponse } from 'src/app/api/models/package.models';
import { ErrorText } from 'src/shared/error-text';
import { scoped } from '../../../../i18n/i18n';
import { AssetTypes } from '../../explorer/asset-types';
import { AssetEntry, AssetPaths } from '../../explorer/asset-paths';
import { PackageContents } from '../package-contents';
import { PackageLibraryService } from '../package-library.service';
import { PackageTypes } from '../package-types';

const tr = scoped('editor.packages.package_dialog');

/** Makes a package of the user's library from folders and files of the project, or its next version. */
@Component({
  selector: 'app-package-dialog',
  templateUrl: './package-dialog.html',
  styleUrl: './package-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageDialog implements OnInit {
  protected readonly tr = tr;
  protected readonly icon = AssetTypes.icon;
  private readonly library = inject(PackageLibraryService);

  /** The folders and files it is made from. */
  readonly chosen = input.required<AssetEntry[]>();

  readonly saved = output<PackageResponse>();
  readonly closed = output<void>();

  protected readonly name = signal('');
  protected readonly description = signal('');
  protected readonly withNeeded = signal(true);
  protected readonly contents = signal<PackageContents | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  /** The library's package with that name: this makes its next version. */
  protected readonly existing = computed(() => this.library.named(this.name()));
  protected readonly going = computed(() => {
    const contents = this.contents();
    return contents ? [...contents.files, ...(this.withNeeded() ? contents.needed : [])] : [];
  });
  protected readonly summary = computed(() => PackageTypes.summary(PackageTypes.count(this.going())));
  protected readonly size = computed(() => PackageTypes.size(this.going().reduce((sum, f) => sum + f.size, 0)));
  protected readonly ready = computed(() => !this.busy() && !!this.name().trim() && !!this.contents()?.files.length);

  async ngOnInit(): Promise<void> {
    await this.library.refresh();
    const installed = this.library.installedAt(this.chosen());
    if (!this.name()) this.name.set(installed?.name ?? this.defaultName());
    this.description.set(this.description() || (this.existing()?.description ?? ''));
    try {
      this.contents.set(await this.library.contents(this.chosen()));
    } catch (err) {
      this.error.set(ErrorText.of(err, tr('error.not_read')));
    }
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.ready()) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      this.saved.emit(await this.library.save(this.name(), this.description().trim(), this.going()));
    } catch (err) {
      this.error.set(ErrorText.of(err, tr('error.not_saved')));
    } finally {
      this.busy.set(false);
    }
  }

  @HostListener('keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    // The explorer behind has its own keys (Del, F2, Ctrl+D...).
    event.stopPropagation();
    if (event.key === 'Escape' && !this.busy()) this.closed.emit();
  }

  private defaultName(): string {
    const [first] = this.chosen();
    return first.kind === 'folder' ? first.name : AssetPaths.split(first.name).base;
  }
}
