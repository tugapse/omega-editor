import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { PackageResponse } from 'src/app/api/models/package.models';
import { scoped } from '../../../../i18n/i18n';
import { PackageState } from '../package-library.service';
import { PackageTypes } from '../package-types';

const tr = scoped('editor.packages.package_card');

/** A package of the library: its picture, what it holds, and what can be done with it. */
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.html',
  styleUrl: './package-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageCard {
  protected readonly tr = tr;

  readonly item = input.required<PackageResponse>();
  readonly state = input.required<PackageState>();
  readonly picture = input<string>();
  /** It is being put in the project. */
  readonly busy = input(false);
  readonly disabled = input(false);

  readonly install = output<void>();
  readonly show = output<void>();
  readonly delete = output<void>();
  readonly describe = output<{ name: string; description: string }>();

  protected readonly editing = signal(false);
  protected readonly icon = computed(() => PackageTypes.icon(this.item().types));
  protected readonly summary = computed(() => PackageTypes.summary(this.item().types));
  protected readonly size = computed(() => PackageTypes.size(this.item().sizeBytes));

  protected submit(event: Event, name: string, description: string): void {
    event.preventDefault();
    if (!name.trim()) return;
    this.editing.set(false);
    this.describe.emit({ name: name.trim(), description: description.trim() });
  }
}
