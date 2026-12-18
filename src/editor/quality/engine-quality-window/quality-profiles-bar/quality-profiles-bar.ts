import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { ProjectQualityService } from '@editor/quality/project-quality.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.quality_profiles');

/** The project's quality profiles: which one is edited, their names, and those the game starts with. */
@Component({
  selector: 'editor-quality-profiles-bar',
  templateUrl: './quality-profiles-bar.html',
  styleUrl: './quality-profiles-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QualityProfilesBar {
  protected readonly tr = tr;
  protected readonly quality = inject(ProjectQualityService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly confirmation = inject(ConfirmationService);

  /** The two starts, as the selects show them. */
  readonly devices = [
    { id: 'desktop', label: tr('label.start_desktop'), icon: 'fa-desktop' },
    { id: 'mobile', label: tr('label.start_mobile'), icon: 'fa-mobile-screen' },
  ] as const;

  async create(): Promise<void> {
    await this.quality.create();
    await this.explorer.refresh();
  }

  /** A new profile, the same as the selected one. */
  add(): void {
    const from = this.quality.selected();
    this.quality.add(from ? tr('label.copy_of', { name: from.name }) : tr('label.new_profile'), from?.overrides ?? {});
  }

  rename(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!this.quality.rename(input.value)) input.value = this.quality.selected()?.name ?? '';
  }

  remove(): void {
    const name = this.quality.selected()?.name;
    if (!name) return;
    this.confirmation
      .confirm({ title: tr('title.delete'), message: tr('question.delete', { name }) })
      .subscribe((ok) => ok && this.quality.selected()?.name === name && this.quality.remove());
  }

  startWith(device: 'desktop' | 'mobile', event: Event): void {
    this.quality.startWith(device, (event.target as HTMLSelectElement).value || null);
  }
}
