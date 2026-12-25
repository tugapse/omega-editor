import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { ToastService } from '@editor/shell/toast/toast.service';
import { WindowService } from '@editor/shell/window/window.service';
import { PackageResponse } from 'src/app/api/models/package.models';
import { ErrorText } from 'src/shared/error-text';
import { scoped } from '../../../../i18n/i18n';
import { AssetsExplorerService } from '../../explorer/assets-explorer.service';
import { PackageCard } from '../package-card/package-card';
import { PackageLibraryService } from '../package-library.service';

const tr = scoped('editor.packages.library_window');

/** The user's packages, to put in the open project. */
@Component({
  selector: 'app-package-library-window',
  imports: [PackageCard],
  templateUrl: './library-window.html',
  styleUrl: './library-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageLibraryWindow implements OnInit {
  protected readonly tr = tr;
  protected readonly library = inject(PackageLibraryService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly toast = inject(ToastService);

  protected readonly query = signal('');
  /** The package being put in the project. */
  protected readonly installing = signal<string | null>(null);
  protected readonly shown = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    return this.library.packages().filter((p) => {
      const text = `${p.name} ${p.description ?? ''}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  });

  static open(windows: WindowService): void {
    windows.openOnce({ component: PackageLibraryWindow, kind: 'package-library', title: tr('title.window'), iconName: 'fa-box-open', footer: '' });
  }

  ngOnInit(): void {
    void this.library.refresh();
  }

  protected async install(item: PackageResponse): Promise<void> {
    if (!(await this.confirmed(item))) return;
    this.installing.set(item.id);
    try {
      const done = await this.library.install(item);
      this.toast.show(
        done.updated
          ? tr('status.updated', { name: item.name, version: done.version })
          : tr('status.added', { name: item.name, folder: done.folder }),
      );
    } catch (err) {
      this.toast.error(ErrorText.of(err, tr('error.not_added', { name: item.name })));
      console.error(err);
    } finally {
      this.installing.set(null);
    }
  }

  protected async delete(item: PackageResponse): Promise<void> {
    if (!(await this.explorer.ask(tr('title.delete'), tr('question.delete', { name: item.name }), tr('button.delete')))) return;
    await this.attempt(() => this.library.delete(item), tr('error.not_deleted', { name: item.name }));
  }

  protected describe(item: PackageResponse, { name, description }: { name: string; description: string }): Promise<void> {
    return this.attempt(() => this.library.describe(item, name, description), tr('error.not_changed', { name: item.name }));
  }

  /** An update writes over the project's files; in the project it came from, a package is a second copy. */
  private async confirmed(item: PackageResponse): Promise<boolean> {
    if (this.library.state(item) === 'outdated') {
      return this.explorer.ask(tr('title.update'), tr('question.update', { name: item.name }), tr('button.update'));
    }
    if (item.sourceProjectId === this.library.projectId()) {
      return this.explorer.ask(tr('title.add'), tr('question.add_to_source', { name: item.name }), tr('button.add'));
    }
    return true;
  }

  private async attempt(action: () => Promise<void>, failure: string): Promise<void> {
    try {
      await action();
    } catch (err) {
      this.toast.error(ErrorText.of(err, failure));
    }
  }
}
